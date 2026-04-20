import { Loader2 } from "lucide-react";

export default function LoadingPopup({ show }) {
  if (!show) return null;

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50">
      <div className="bg-white p-6 rounded-2xl shadow-xl flex flex-col items-center gap-3 animate-fadeIn">
        <div className="animate-spin">
          <Loader2 className="w-12 h-12" />
        </div>
        <p className="text-lg font-medium text-gray-700">Loading data...</p>
      </div>
    </div>
  );
}
