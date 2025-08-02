import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Document } from "@shared/schema";
import { Eye, Edit, Copy, Trash2, Plus, Search } from "lucide-react";
import { useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface DocumentListProps {
  documentType: string;
  onCreateNew: () => void;
  onEdit: (document: Document) => void;
  onDelete: (document: Document) => void;
}

export default function DocumentList({ documentType, onCreateNew, onEdit, onDelete }: DocumentListProps) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [sortFilter, setSortFilter] = useState("newest");
  const { toast } = useToast();

  const { data: documents, isLoading } = useQuery<Document[]>({
    queryKey: ["/api/documents", { type: documentType, search, status: statusFilter === "all" ? "" : statusFilter, sort: sortFilter }],
  });

  const cloneMutation = useMutation({
    mutationFn: async (documentId: string) => {
      const response = await apiRequest("POST", `/api/documents/${documentId}/clone`);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/documents"] });
      toast({
        title: "Success",
        description: "Document cloned successfully",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to clone document",
        variant: "destructive",
      });
    },
  });

  const getStatusBadge = (status: string) => {
    const baseClasses = "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium";
    switch (status) {
      case "active":
        return `${baseClasses} bg-green-100 text-green-800`;
      case "draft":
        return `${baseClasses} bg-yellow-100 text-yellow-800`;
      case "archived":
        return `${baseClasses} bg-gray-100 text-gray-800`;
      default:
        return `${baseClasses} bg-slate-100 text-slate-800`;
    }
  };

  const formatDate = (dateString: string | Date) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const getDocumentTypeLabel = (type: string) => {
    const typeMap: Record<string, string> = {
      contracts: "Contract Documents",
      invoices: "Invoice Documents",
      reports: "Report Documents",
      "hr-documents": "HR Documents",
    };
    return typeMap[type] || "Documents";
  };

  if (isLoading) {
    return (
      <div className="bg-white rounded-xl border border-slate-200">
        <div className="p-6 border-b border-slate-200">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-4 sm:space-y-0">
            <div>
              <div className="h-6 bg-slate-200 rounded w-48 mb-2 animate-pulse"></div>
              <div className="h-4 bg-slate-200 rounded w-64 animate-pulse"></div>
            </div>
          </div>
        </div>
        <div className="p-6">
          <div className="space-y-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="h-16 bg-slate-100 rounded animate-pulse"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl border border-slate-200">
      <div className="p-6 border-b border-slate-200">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-4 sm:space-y-0">
          <div>
            <h2 className="text-xl font-semibold text-slate-900">{getDocumentTypeLabel(documentType)}</h2>
            <p className="text-sm text-slate-600 mt-1">Manage your {documentType} documents</p>
          </div>
          <div className="flex items-center space-x-3">
            <Button onClick={onCreateNew} className="flex items-center space-x-2">
              <Plus className="h-4 w-4" />
              <span>New Document</span>
            </Button>
          </div>
        </div>
        
        <div className="mt-6 flex flex-col sm:flex-row space-y-3 sm:space-y-0 sm:space-x-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 h-4 w-4" />
            <Input
              type="text"
              placeholder="Search documents..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10"
            />
          </div>
          <div className="flex space-x-3">
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[140px]">
                <SelectValue placeholder="All Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="draft">Draft</SelectItem>
                <SelectItem value="archived">Archived</SelectItem>
              </SelectContent>
            </Select>
            <Select value={sortFilter} onValueChange={setSortFilter}>
              <SelectTrigger className="w-[140px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="newest">Newest First</SelectItem>
                <SelectItem value="oldest">Oldest First</SelectItem>
                <SelectItem value="name">Name A-Z</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-slate-50 border-b border-slate-200">
            <tr>
              <th className="text-left py-3 px-6 text-sm font-medium text-slate-700">Document</th>
              <th className="text-left py-3 px-6 text-sm font-medium text-slate-700">Status</th>
              <th className="text-left py-3 px-6 text-sm font-medium text-slate-700">Created</th>
              <th className="text-left py-3 px-6 text-sm font-medium text-slate-700">Modified</th>
              <th className="text-right py-3 px-6 text-sm font-medium text-slate-700">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {documents?.length === 0 ? (
              <tr>
                <td colSpan={5} className="py-12 text-center">
                  <div className="text-slate-500">
                    <i className="fas fa-file-alt text-4xl mb-4 text-slate-300"></i>
                    <p className="text-lg font-medium">No documents found</p>
                    <p className="text-sm">Create your first document to get started</p>
                  </div>
                </td>
              </tr>
            ) : (
              documents?.map((doc) => (
                <tr key={doc.id} className="hover:bg-slate-50 transition-colors">
                  <td className="py-4 px-6">
                    <div className="flex items-center space-x-3">
                      <div className="flex-shrink-0">
                        <i className="fas fa-file-contract text-slate-400"></i>
                      </div>
                      <div>
                        <div className="font-medium text-slate-900">{doc.name}</div>
                        <div className="text-sm text-slate-500">{doc.description || "No description"}</div>
                      </div>
                    </div>
                  </td>
                  <td className="py-4 px-6">
                    <span className={getStatusBadge(doc.status)}>
                      {doc.status.charAt(0).toUpperCase() + doc.status.slice(1)}
                    </span>
                  </td>
                  <td className="py-4 px-6 text-sm text-slate-600">
                    {formatDate(doc.createdAt)}
                  </td>
                  <td className="py-4 px-6 text-sm text-slate-600">
                    {formatDate(doc.modifiedAt)}
                  </td>
                  <td className="py-4 px-6 text-right">
                    <div className="flex items-center justify-end space-x-2">
                      <Button variant="ghost" size="sm" title="View">
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="sm" onClick={() => onEdit(doc)} title="Edit">
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        onClick={() => cloneMutation.mutate(doc.id)}
                        disabled={cloneMutation.isPending}
                        title="Clone"
                      >
                        <Copy className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="sm" onClick={() => onDelete(doc)} title="Delete">
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {documents && documents.length > 0 && (
        <div className="px-6 py-4 border-t border-slate-200 flex items-center justify-between">
          <div className="text-sm text-slate-600">
            Showing <span className="font-medium">1</span> to <span className="font-medium">{documents.length}</span> of <span className="font-medium">{documents.length}</span> results
          </div>
        </div>
      )}
    </div>
  );
}