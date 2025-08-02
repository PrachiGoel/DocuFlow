import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertDocumentSchema } from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  // Get all document types
  app.get("/api/document-types", async (req, res) => {
    try {
      const documentTypes = await storage.getDocumentTypes();
      const typesWithCounts = await Promise.all(
        documentTypes.map(async (type) => {
          const documents = await storage.getDocumentsByType(type.id);
          return {
            ...type,
            count: documents.length
          };
        })
      );
      res.json(typesWithCounts);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch document types" });
    }
  });

  // Get all documents or filter by type
  app.get("/api/documents", async (req, res) => {
    try {
      const { type, search, status, sort } = req.query;
      
      let documents = type 
        ? await storage.getDocumentsByType(type as string)
        : await storage.getDocuments();

      // Apply search filter
      if (search) {
        const searchTerm = (search as string).toLowerCase();
        documents = documents.filter(doc => 
          doc.name.toLowerCase().includes(searchTerm) ||
          doc.description?.toLowerCase().includes(searchTerm) ||
          doc.client.toLowerCase().includes(searchTerm)
        );
      }

      // Apply status filter
      if (status) {
        documents = documents.filter(doc => doc.status === status);
      }

      // Apply sorting
      if (sort === "oldest") {
        documents.sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
      } else if (sort === "name") {
        documents.sort((a, b) => a.name.localeCompare(b.name));
      }
      // Default is newest first (already sorted in storage)

      res.json(documents);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch documents" });
    }
  });

  // Get single document
  app.get("/api/documents/:id", async (req, res) => {
    try {
      const document = await storage.getDocument(req.params.id);
      if (!document) {
        return res.status(404).json({ message: "Document not found" });
      }
      res.json(document);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch document" });
    }
  });

  // Create new document
  app.post("/api/documents", async (req, res) => {
    try {
      const validatedData = insertDocumentSchema.parse(req.body);
      const document = await storage.createDocument(validatedData);
      res.status(201).json(document);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create document" });
    }
  });

  // Update document
  app.put("/api/documents/:id", async (req, res) => {
    try {
      const validatedData = insertDocumentSchema.partial().parse(req.body);
      const document = await storage.updateDocument(req.params.id, validatedData);
      if (!document) {
        return res.status(404).json({ message: "Document not found" });
      }
      res.json(document);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to update document" });
    }
  });

  // Delete document
  app.delete("/api/documents/:id", async (req, res) => {
    try {
      const success = await storage.deleteDocument(req.params.id);
      if (!success) {
        return res.status(404).json({ message: "Document not found" });
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ message: "Failed to delete document" });
    }
  });

  // Clone document
  app.post("/api/documents/:id/clone", async (req, res) => {
    try {
      const originalDocument = await storage.getDocument(req.params.id);
      if (!originalDocument) {
        return res.status(404).json({ message: "Document not found" });
      }

      const clonedData = {
        ...originalDocument,
        name: `${originalDocument.name} (Copy)`,
        status: "draft" as const
      };
      
      // Remove id, createdAt, modifiedAt for the insert
      const { id, createdAt, modifiedAt, ...insertData } = clonedData;
      
      const validatedData = insertDocumentSchema.parse(insertData);
      const clonedDocument = await storage.createDocument(validatedData);
      res.status(201).json(clonedDocument);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to clone document" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
