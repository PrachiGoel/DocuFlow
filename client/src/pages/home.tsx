import { useState } from "react";
import Header from "../components/header";
import DocumentTypeSelector from "../components/document-type-selector";
import DocumentList from "../components/document-list";
import DocumentFormModal from "../components/document-form-modal";
import DeleteConfirmationModal from "../components/delete-confirmation-modal";
import { Document } from "@shared/schema";

export default function Home() {
  const [selectedDocumentType, setSelectedDocumentType] = useState<string>("contracts");
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [editingDocument, setEditingDocument] = useState<Document | null>(null);
  const [deletingDocument, setDeletingDocument] = useState<Document | null>(null);

  const handleEdit = (document: Document) => {
    setEditingDocument(document);
    setIsCreateModalOpen(true);
  };

  const handleDelete = (document: Document) => {
    setDeletingDocument(document);
    setIsDeleteModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsCreateModalOpen(false);
    setEditingDocument(null);
  };

  const handleCloseDeleteModal = () => {
    setIsDeleteModalOpen(false);
    setDeletingDocument(null);
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <Header />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <DocumentTypeSelector 
          selectedType={selectedDocumentType}
          onTypeSelect={setSelectedDocumentType}
        />
        
        <DocumentList 
          documentType={selectedDocumentType}
          onCreateNew={() => setIsCreateModalOpen(true)}
          onEdit={handleEdit}
          onDelete={handleDelete}
        />
      </main>

      <DocumentFormModal
        isOpen={isCreateModalOpen}
        onClose={handleCloseModal}
        document={editingDocument}
        documentType={selectedDocumentType}
      />

      <DeleteConfirmationModal
        isOpen={isDeleteModalOpen}
        onClose={handleCloseDeleteModal}
        document={deletingDocument}
      />
    </div>
  );
}
