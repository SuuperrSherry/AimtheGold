import { useRef, useState } from "react";
import { RotateCcw, Save, UploadCloud } from "lucide-react";
import { createArrowHit, createTargetEnd } from "../domain/sessionFactory";
import { calculateScore } from "../domain/targetScoring";
import type { ArrowHit, TargetEnd } from "../domain/types";
import { recognizeTargetPhoto } from "../services/mockRecognition";
import { TargetFace } from "./TargetFace";

interface RecognitionReviewProps {
  arrowsPerEnd: number;
  nextEndNumber: number;
  onSave: (end: TargetEnd) => void;
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = () => {
      if (typeof reader.result === "string") {
        resolve(reader.result);
        return;
      }

      reject(new Error("Unable to read the selected photo."));
    };

    reader.onerror = () => {
      reject(new Error("Unable to read the selected photo."));
    };

    reader.readAsDataURL(file);
  });
}

function reindexHits(hits: ArrowHit[]): ArrowHit[] {
  return hits.map((hit, index) => ({
    ...hit,
    arrowNumber: index + 1
  }));
}

export function RecognitionReview({ arrowsPerEnd, nextEndNumber, onSave }: RecognitionReviewProps) {
  const requestIdRef = useRef(0);
  const [photoDataUrl, setPhotoDataUrl] = useState<string | undefined>();
  const [hits, setHits] = useState<ArrowHit[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [statusText, setStatusText] = useState("Upload a target photo to simulate detection.");

  function invalidatePendingRecognition() {
    requestIdRef.current += 1;
    setIsProcessing(false);
  }

  function resetReviewState(message: string) {
    invalidatePendingRecognition();
    setHits([]);
    setPhotoDataUrl(undefined);
    setStatusText(message);
  }

  function addHit(x: number, y: number) {
    if (isProcessing) {
      setStatusText("Wait for recognition to finish before editing this end.");
      return;
    }

    if (hits.length >= arrowsPerEnd) {
      setStatusText(`Reached the ${arrowsPerEnd}-arrow limit for this end.`);
      return;
    }

    const nextHits = reindexHits([
      ...hits,
      createArrowHit({
        arrowNumber: hits.length + 1,
        xNormalized: x,
        yNormalized: y,
        score: calculateScore({ x, y }),
        confidence: 1,
        source: "manualPoint",
        corrected: false
      })
    ]);

    setHits(nextHits);
    setStatusText(`Added manual hit ${nextHits.length}.`);
  }

  function deleteHit(id: string) {
    if (isProcessing) {
      setStatusText("Wait for recognition to finish before editing this end.");
      return;
    }

    setHits((currentHits) => reindexHits(currentHits.filter((hit) => hit.id !== id)));
  }

  function clearHits() {
    resetReviewState("All points cleared.");
  }

  async function handlePhotoChange(file: File) {
    invalidatePendingRecognition();
    const requestId = requestIdRef.current;
    setPhotoDataUrl(undefined);
    setHits([]);
    setIsProcessing(true);

    setStatusText("Reading photo...");

    try {
      const dataUrl = await readFileAsDataUrl(file);

      if (requestId !== requestIdRef.current) {
        return;
      }

      setPhotoDataUrl(dataUrl);
      setStatusText("Running recognition...");

      try {
        const result = await recognizeTargetPhoto(arrowsPerEnd);

        if (requestId !== requestIdRef.current) {
          return;
        }

        setHits(result.hits);
        setStatusText(
          result.status === "needsReview"
            ? "Recognition complete. Some hits need review before saving."
            : "Recognition complete. Review the hits before saving.",
        );
      } catch (error) {
        if (requestId !== requestIdRef.current) {
          return;
        }

        setHits([]);
        setPhotoDataUrl(undefined);
        setStatusText(
          error instanceof Error
            ? `Recognition failed: ${error.message} You can still add hits manually.`
            : "Recognition failed. You can still add hits manually.",
        );
      }
    } catch (error) {
      if (requestId !== requestIdRef.current) {
        return;
      }

      setHits([]);
      setPhotoDataUrl(undefined);
      setStatusText(
        error instanceof Error
          ? `Photo upload failed: ${error.message}`
          : "Photo upload failed.",
      );
    } finally {
      if (requestId === requestIdRef.current) {
        setIsProcessing(false);
      }
    }
  }

  function handleSave() {
    invalidatePendingRecognition();
    onSave(createTargetEnd(nextEndNumber, hits, photoDataUrl));
    setHits([]);
    setPhotoDataUrl(undefined);
    setStatusText("End saved. Upload another photo to continue.");
  }

  return (
    <section className="panel reviewGrid">
      <div className="reviewColumn">
        <div className="panelHeader">
          <span className="panelIcon panelIcon--blue" aria-hidden="true">
            <UploadCloud size={18} />
          </span>
          <div>
            <p className="panelKicker">Photo input</p>
            <h2>Recognition review</h2>
          </div>
        </div>

        <label className="fileInput uploadDropZone">
          <span className="fileInput__label">
            <UploadCloud size={18} aria-hidden="true" />
            Target photo
          </span>
          <span className="fileInput__hint">Upload a target image, then review or correct each point.</span>
          <input
            type="file"
            accept="image/*"
            onChange={(event) => {
              const file = event.currentTarget.files?.[0];
              event.currentTarget.value = "";

              if (file) {
                void handlePhotoChange(file);
              }
            }}
          />
        </label>

        {photoDataUrl ? (
          <img className="photoPreview" src={photoDataUrl} alt="Uploaded target photo preview" />
        ) : (
          <div className="photoPreview photoPreview--empty" aria-hidden="true">
            No photo selected yet.
          </div>
        )}

        <p className="statusText" aria-live="polite">
          {statusText}
        </p>
      </div>

      <div className="reviewColumn">
        <TargetFace hits={hits} editable={!isProcessing} onAddHit={addHit} onDeleteHit={deleteHit} />

        <div className="actionRow">
          <button type="button" className="secondaryButton" onClick={clearHits}>
            <RotateCcw size={16} aria-hidden="true" />
            Clear points
          </button>
          <button type="button" className="primaryButton" onClick={handleSave} disabled={hits.length === 0 || isProcessing}>
            <Save size={16} aria-hidden="true" />
            Save end
          </button>
        </div>
      </div>
    </section>
  );
}
