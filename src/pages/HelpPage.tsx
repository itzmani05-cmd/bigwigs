import { ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";

const HELP_URL = "/help.html";

export default function HelpPage() {
  const navigate = useNavigate();

  return (
    <div className="flex h-screen flex-col">
      <div className="flex items-center gap-3 border-b bg-white px-4 py-3">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-sm font-medium text-brand-blue-600 hover:text-brand-blue-700"
        >
          <ArrowLeft size={16} />
          Back
        </button>
        <h1 className="text-sm font-semibold text-gray-800">Help</h1>
      </div>
      <iframe src={HELP_URL} title="Help" className="w-full flex-1 border-0" />
    </div>
  );
}