import { useQuery } from "@tanstack/react-query";

interface DocumentTypeWithCount {
  id: string;
  name: string;
  description: string;
  icon: string;
  count: number;
}

interface DocumentTypeSelectorProps {
  selectedType: string;
  onTypeSelect: (typeId: string) => void;
}

export default function DocumentTypeSelector({ selectedType, onTypeSelect }: DocumentTypeSelectorProps) {
  const { data: documentTypes, isLoading } = useQuery<DocumentTypeWithCount[]>({
    queryKey: ["/api/document-types"],
  });

  if (isLoading) {
    return (
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-slate-900 mb-6">Select Document Type</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="bg-white rounded-xl border border-slate-200 p-6 animate-pulse">
              <div className="w-12 h-12 bg-slate-200 rounded-lg mb-4"></div>
              <div className="h-5 bg-slate-200 rounded mb-2"></div>
              <div className="h-4 bg-slate-200 rounded"></div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="mb-8">
      <h2 className="text-2xl font-bold text-slate-900 mb-6">Select Document Type</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {documentTypes?.map((type) => (
          <div
            key={type.id}
            className={`bg-white rounded-xl border p-6 hover:border-primary/30 hover:shadow-md transition-all duration-200 cursor-pointer group ${
              selectedType === type.id ? "border-primary shadow-md" : "border-slate-200"
            }`}
            onClick={() => onTypeSelect(type.id)}
          >
            <div className={`flex items-center justify-center w-12 h-12 rounded-lg mb-4 transition-colors ${
              selectedType === type.id 
                ? "bg-primary/20 group-hover:bg-primary/30" 
                : "bg-primary/10 group-hover:bg-primary/20"
            }`}>
              <i className={`${type.icon} text-primary text-xl`}></i>
            </div>
            <h3 className="font-semibold text-slate-900 mb-2">{type.name}</h3>
            <p className="text-sm text-slate-600">{type.description}</p>
            <div className="mt-4 text-sm text-slate-500">
              <span>{type.count}</span> documents
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}