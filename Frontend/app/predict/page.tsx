import PredictionForm from "@/components/PredictionForm";

export const metadata = {
  title: "Single Predictor — BeanSense",
  description: "Enter 7 bean measurements or upload an image to predict dry bean variety.",
};

export default function PredictPage() {
  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="space-y-3 border-b border-slate-200 pb-6">
        <div className="section-badge">Neural Inference Tool</div>
        <h1 className="font-display text-4xl sm:text-5xl font-normal text-slate-900 tracking-tight">
          Predict Dry Bean Variety
        </h1>
        <p className="text-slate-600 text-sm sm:text-base max-w-2xl">
          Enter 7 morphological shape measurements, upload a photo for automatic contour extraction, or select a preset sample bean to classify in real time.
        </p>
      </div>

      {/* Main Form Component */}
      <PredictionForm />
    </div>
  );
}
