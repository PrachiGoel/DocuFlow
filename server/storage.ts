import { type Document, type InsertDocument, type DocumentType, type InsertDocumentType } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Document operations
  getDocuments(): Promise<Document[]>;
  getDocument(id: string): Promise<Document | undefined>;
  getDocumentsByType(type: string): Promise<Document[]>;
  createDocument(document: InsertDocument): Promise<Document>;
  updateDocument(id: string, document: Partial<InsertDocument>): Promise<Document | undefined>;
  deleteDocument(id: string): Promise<boolean>;
  
  // Document type operations
  getDocumentTypes(): Promise<DocumentType[]>;
  getDocumentType(id: string): Promise<DocumentType | undefined>;
  createDocumentType(documentType: InsertDocumentType): Promise<DocumentType>;
}

export class MemStorage implements IStorage {
  private documents: Map<string, Document>;
  private documentTypes: Map<string, DocumentType>;

  constructor() {
    this.documents = new Map();
    this.documentTypes = new Map();
    
    // Initialize with default document types
    this.initializeDocumentTypes();
  }

  private initializeDocumentTypes() {
    const defaultTypes: DocumentType[] = [
      {
        id: "contracts",
        name: "Contracts",
        description: "Legal agreements and contracts",
        icon: "fas fa-file-alt"
      },
      {
        id: "invoices",
        name: "Invoices",
        description: "Billing and payment documents",
        icon: "fas fa-receipt"
      },
      {
        id: "reports",
        name: "Reports",
        description: "Analytics and business reports",
        icon: "fas fa-clipboard-list"
      },
      {
        id: "hr-documents",
        name: "HR Documents",
        description: "Employee and personnel files",
        icon: "fas fa-users"
      }
    ];

    defaultTypes.forEach(type => {
      this.documentTypes.set(type.id, type);
    });
  }

  async getDocuments(): Promise<Document[]> {
    return Array.from(this.documents.values()).sort((a, b) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }

  async getDocument(id: string): Promise<Document | undefined> {
    return this.documents.get(id);
  }

  async getDocumentsByType(type: string): Promise<Document[]> {
    return Array.from(this.documents.values())
      .filter(doc => doc.type === type)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  async createDocument(insertDocument: InsertDocument): Promise<Document> {
    const id = randomUUID();
    const now = new Date();
    const document: Document = {
      ...insertDocument,
      description: insertDocument.description || null,
      startDate: insertDocument.startDate || null,
      endDate: insertDocument.endDate || null,
      value: insertDocument.value || null,
      notes: insertDocument.notes || null,
      status: insertDocument.status || "draft",
      id,
      createdAt: now,
      modifiedAt: now
    };
    this.documents.set(id, document);
    return document;
  }

  async updateDocument(id: string, updateData: Partial<InsertDocument>): Promise<Document | undefined> {
    const existing = this.documents.get(id);
    if (!existing) return undefined;

    const updated: Document = {
      ...existing,
      ...updateData,
      modifiedAt: new Date()
    };
    this.documents.set(id, updated);
    return updated;
  }

  async deleteDocument(id: string): Promise<boolean> {
    return this.documents.delete(id);
  }

  async getDocumentTypes(): Promise<DocumentType[]> {
    return Array.from(this.documentTypes.values());
  }

  async getDocumentType(id: string): Promise<DocumentType | undefined> {
    return this.documentTypes.get(id);
  }

  async createDocumentType(documentType: InsertDocumentType): Promise<DocumentType> {
    const type: DocumentType = { ...documentType };
    this.documentTypes.set(type.id, type);
    return type;
  }
}

export const storage = new MemStorage();
