import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Building from "./Building";
import GradePlate from "./GradePlate";
import Map from "./Map";
import PrintReport from "./PrintReport";
import Seismograph from "./Seismograph";
import { fetchEvaluation } from "../Api";
import { GRADES, GRADE_LETTERS } from "../data/grades";
import { useStreet } from "../motion/hooks";
import { getGeneralErrorMessage, toUserFriendlyFieldErrors } from "../utils/errorMapping";

const STEPS = ["Konum", "Bina", "Sonuç"];
const ANALYSIS_LINES = [
  "Konum okunuyor",
  "Yapım yılı ve kat sayısı işleniyor",
  "Not hesaplanıyor"
];

function AddressForm({ initialYearBuilt = "", initialFloorCount = "" }) {
  const [address, setAddress] = useState("");
  const [yearBuilt, setYearBuilt] = useState(initialYearBuilt);
  const [floorCount, setFloorCount] = useState(initialFloorCount);
  const [addressMode, setAddressMode] = useState("manual");
  const [mapCoordinates, setMapCoordinates] = useState(null);
  const [formStep, setFormStep] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [generalError, setGeneralError] = useState("");
  const [evaluationResult, setEvaluationResult] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisStep, setAnalysisStep] = useState(0);
  const formRef = useRef(null);
  const stageRef = useRef(null);
  const lastStage = useRef("1-false");
  const [street] = useStreet();

  // Hesaplama sürdükçe yandaki bina sallanır, sismograf onu çizer.
  useEffect(() => {
    if (!isAnalyzing) return undefined;
    street.quake({ endless: true });
    return () => street.stop();
  }, [isAnalyzing, street]);

  // Üstteki çizimde seçilen değerler forma taşınır.
  useEffect(() => {
    if (initialYearBuilt) setYearBuilt(initialYearBuilt);
  }, [initialYearBuilt]);
  useEffect(() => {
    if (initialFloorCount) setFloorCount(initialFloorCount);
  }, [initialFloorCount]);

  // Adım değişince odak yeni adımın başlığına geçer, hatada ilk hatalı alana.
  useEffect(() => {
    const stage = `${formStep}-${isAnalyzing}`;
    if (lastStage.current !== stage) stageRef.current?.focus();
    lastStage.current = stage;
  }, [formStep, isAnalyzing]);
  useEffect(() => {
    if (Object.keys(fieldErrors).length > 0) {
      formRef.current?.querySelector("[aria-invalid='true']")?.focus();
    }
  }, [fieldErrors]);

  const MIN_YEAR_BUILT = 1800;
  const MAX_YEAR_BUILT = new Date().getFullYear();
  const MIN_FLOOR_COUNT = 0;
  const MAX_FLOOR_COUNT = 100;
  const MAX_ADDRESS_LENGTH = 500;

  const sanitizeNumericInput = (value) => (value || "").replace(/[<>'";-]/g, "").replace(/\D/g, "");

  const handleYearBuiltChange = (event) => {
    const cleaned = sanitizeNumericInput(event.target.value).slice(0, 4);
    setYearBuilt(cleaned);
  };

  const handleFloorCountChange = (event) => {
    let cleaned = sanitizeNumericInput(event.target.value).slice(0, 3);
    const numeric = Number(cleaned);
    if (!Number.isNaN(numeric) && numeric > MAX_FLOOR_COUNT) {
      cleaned = String(MAX_FLOOR_COUNT);
    }
    setFloorCount(cleaned);
  };

  const normalizeOptionalText = (value) => {
    const trimmed = (value || "").trim();
    return trimmed === "" ? null : trimmed;
  };

  const normalizeOptionalNumber = (value) => {
    if (value === undefined || value === null || value === "") {
      return null;
    }

    const numericValue = Number(value);
    return Number.isFinite(numericValue) ? numericValue : null;
  };

  const toRequiredInt = (value) => {
    if (value === "" || value === null || value === undefined) {
      return null;
    }

    const numericValue = Number(value);
    return Number.isFinite(numericValue) ? Math.trunc(numericValue) : null;
  };

  const isInRange = (value, min, max) => Number.isInteger(value) && value >= min && value <= max;

  const validateStep2 = () => {
    const nextErrors = {};

    const numericYearBuilt = toRequiredInt(yearBuilt);
    const numericFloorCount = toRequiredInt(floorCount);
    const latitudeValue = normalizeOptionalNumber(mapCoordinates?.lat);
    const longitudeValue = normalizeOptionalNumber(mapCoordinates?.lng);

    if (numericYearBuilt === null) {
      nextErrors.yearBuilt = "Yapım yılını girin. Emin değilseniz yaklaşık bir yıl yazın.";
    } else if (!Number.isInteger(numericYearBuilt)) {
      nextErrors.yearBuilt = "Yapım yılı geçerli bir sayı olmalıdır.";
    } else if (!isInRange(numericYearBuilt, MIN_YEAR_BUILT, MAX_YEAR_BUILT)) {
      nextErrors.yearBuilt = `Yapım yılı ${MIN_YEAR_BUILT}-${MAX_YEAR_BUILT} aralığında olmalıdır.`;
    }

    if (numericFloorCount === null) {
      nextErrors.floorCount = "Kat sayısını girin.";
    } else if (!isInRange(numericFloorCount, MIN_FLOOR_COUNT, MAX_FLOOR_COUNT)) {
      nextErrors.floorCount = `Kat sayısı ${MIN_FLOOR_COUNT}-${MAX_FLOOR_COUNT} aralığında olmalıdır.`;
    }
    if (latitudeValue !== null && (latitudeValue < -90 || latitudeValue > 90)) {
      nextErrors.latitude = "Enlem -90 ile 90 arasında olmalıdır.";
    }
    if (longitudeValue !== null && (longitudeValue < -180 || longitudeValue > 180)) {
      nextErrors.longitude = "Boylam -180 ile 180 arasında olmalıdır.";
    }

    setFieldErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateStep2()) {
      return;
    }

    // Reset results and errors
    setGeneralError("");
    setEvaluationResult(null);
    setFieldErrors({});
    setIsLoading(true);

    const normalizedPayload = {
      yearBuilt: toRequiredInt(yearBuilt),
      floorCount: toRequiredInt(floorCount),
      address: normalizeOptionalText(address),
      buildingType: null,
      latitude: normalizeOptionalNumber(mapCoordinates?.lat),
      longitude: normalizeOptionalNumber(mapCoordinates?.lng)
    };

    // 1. Start the API call in the background
    let apiPromise = fetchEvaluation(normalizedPayload);
    let apiSuccess = false;
    let apiResult = null;
    let apiError = null;

    apiPromise
      .then((res) => {
        apiSuccess = true;
        apiResult = res;
      })
      .catch((err) => {
        apiSuccess = false;
        apiError = err;
      });

    // 2. Bekleme ekranı: sarsılan bina ve üç satırlık ilerleme
    setIsAnalyzing(true);
    setAnalysisStep(1);

    // Testlerde bekleme yok
    const stepDelay = process.env.NODE_ENV === "test" ? 0 : 700;
    const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

    try {
      await delay(stepDelay);
      setAnalysisStep(2);
      await delay(stepDelay);
      setAnalysisStep(3);
      await delay(stepDelay);

      // 3. Coordinate transition to results
      // If API is still loading, wait for it
      if (!apiSuccess && !apiError) {
        await apiPromise.then((res) => {
          apiSuccess = true;
          apiResult = res;
        }).catch((err) => {
          apiSuccess = false;
          apiError = err;
        });
      }

      // If API failed, throw the error so we handle it in catch block
      if (apiError) {
        throw apiError;
      }

      // If API succeeded, transition to Step 3 (Results)
      if (apiResult) {
        // Backend harf notunu riskClass alanında gönderir.
        const safetyGrade = apiResult.safetyGrade ?? apiResult.riskClass;
        if (!GRADES[safetyGrade]) {
          // Not okunamıyorsa varsayılan bir harf göstermek yanıltıcı olur.
          throw Object.assign(new Error("Geçersiz harf notu"), { status: 502 });
        }
        // Form sonradan değişse de sonuç, hesaplandığı bilgilerle gösterilir.
        setEvaluationResult({
          ...apiResult,
          safetyGrade,
          input: {
            yearBuilt: normalizedPayload.yearBuilt,
            floorCount: normalizedPayload.floorCount,
            address: normalizedPayload.address,
            coordinates: mapCoordinates,
            locationText
          }
        });
        setIsAnalyzing(false);
        setFormStep(3);
      }
    } catch (err) {
      setFieldErrors(toUserFriendlyFieldErrors(err?.details || {}));
      setGeneralError(getGeneralErrorMessage(err));
      setIsAnalyzing(false); // Go back to form if error occurs
    } finally {
      setIsLoading(false);
    }
  };

  const switchToStep2 = (e) => {
    e.preventDefault();
    setGeneralError("");
    setFieldErrors({});

    const trimmedAddress = address.trim();
    const hasAddress = trimmedAddress.length > 0;
    const hasCoordinates = mapCoordinates != null;

    if (!hasAddress && !hasCoordinates) {
      setFieldErrors({
        location: "Devam etmek için adres yazın ya da haritadan konum seçin."
      });
      return;
    }

    if (trimmedAddress.length > MAX_ADDRESS_LENGTH) {
      setFieldErrors({
        address: `Adres en fazla ${MAX_ADDRESS_LENGTH} karakter olabilir.`
      });
      return;
    }

    setFormStep(2);
  };

  const activeStep = isAnalyzing ? 3 : formStep;
  const grade = evaluationResult ? GRADES[evaluationResult.safetyGrade] : null;
  const percentage = evaluationResult?.safetyGradePercentage;
  const hasYear = toRequiredInt(yearBuilt) >= MIN_YEAR_BUILT;
  const locationText = mapCoordinates
    ? `${mapCoordinates.lat.toFixed(5)}, ${mapCoordinates.lng.toFixed(5)}`
    : address.trim();

  return (
    <div className="assess-layout">
      <div className="assess-main" ref={formRef}>
        <ol className="steps">
          {STEPS.map((step, index) => (
            <li
              key={step}
              className={activeStep > index + 1 ? "is-done" : undefined}
              aria-current={activeStep === index + 1 ? "step" : undefined}
            >
              <span className="step-number">{index + 1}</span>
              {step}
            </li>
          ))}
        </ol>

        {formStep === 1 && (
          <form onSubmit={switchToStep2} noValidate>
            <h3 tabIndex={-1} ref={stageRef}>Bina nerede?</h3>

            <div className="mode-switch" role="group" aria-label="Konum girme yöntemi">
              <button type="button" aria-pressed={addressMode === "manual"} onClick={() => setAddressMode("manual")}>
                Adres yaz
              </button>
              <button type="button" aria-pressed={addressMode === "map"} onClick={() => setAddressMode("map")}>
                Haritadan seç
              </button>
            </div>

            {addressMode === "manual" ? (
              <div className="field">
                <label htmlFor="address">Adres</label>
                <input
                  id="address"
                  name="address"
                  type="text"
                  autoComplete="street-address"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Örnek: Moda Caddesi 12, Kadıköy, İstanbul…"
                  maxLength={MAX_ADDRESS_LENGTH}
                  aria-invalid={Boolean(fieldErrors.address || fieldErrors.location)}
                  aria-describedby="address-hint address-error"
                />
                <p className="field-hint" id="address-hint">
                  Adres her zaman tam bulunamayabilir. En doğru sonuç için haritadan binanızı işaretleyin.
                </p>
                <p className="field-error" id="address-error" role="alert">
                  {fieldErrors.address || fieldErrors.location}
                </p>
              </div>
            ) : (
              <div className="field">
                <p className="field-hint">Haritada binanıza dokunun.</p>
                <div className="map-frame">
                  <Map selectedPosition={mapCoordinates} setSelectedPosition={setMapCoordinates} />
                </div>
                {mapCoordinates && <p className="field-hint">Seçilen konum: {locationText}</p>}
                <p className="field-error" role="alert">{fieldErrors.location}</p>
              </div>
            )}

            <button className="button" type="submit">Devam et</button>
          </form>
        )}

        {formStep === 2 && !isAnalyzing && (
          <form onSubmit={handleSubmit} noValidate>
            <h3 tabIndex={-1} ref={stageRef}>Nasıl bir bina?</h3>

            {generalError && <p className="notice notice-error" role="alert">{generalError}</p>}
            {fieldErrors.location && <p className="notice notice-error" role="alert">{fieldErrors.location}</p>}

            <p className="used-location">
              Konum: <strong>{locationText}</strong>
              {mapCoordinates && address.trim() && " (adres yerine haritadaki işaret kullanılacak)"}
            </p>

            <div className="field-pair">
              <div className="field">
                <label htmlFor="yearBuilt">Yapım yılı</label>
                <input
                  id="yearBuilt"
                  name="yearBuilt"
                  type="text"
                  inputMode="numeric"
                  autoComplete="off"
                  value={yearBuilt}
                  onChange={handleYearBuiltChange}
                  placeholder="Örnek: 1994…"
                  aria-invalid={Boolean(fieldErrors.yearBuilt)}
                  aria-describedby="yearBuilt-error"
                />
                <p className="field-error" id="yearBuilt-error" role="alert">{fieldErrors.yearBuilt}</p>
              </div>

              <div className="field">
                <label htmlFor="floorCount">Kat sayısı</label>
                <input
                  id="floorCount"
                  name="floorCount"
                  type="text"
                  inputMode="numeric"
                  autoComplete="off"
                  value={floorCount}
                  onChange={handleFloorCountChange}
                  placeholder="Örnek: 6…"
                  aria-invalid={Boolean(fieldErrors.floorCount)}
                  aria-describedby="floorCount-error"
                />
                <p className="field-error" id="floorCount-error" role="alert">{fieldErrors.floorCount}</p>
              </div>
            </div>
            {(fieldErrors.latitude || fieldErrors.longitude) && (
              <p className="field-error" role="alert">{fieldErrors.latitude || fieldErrors.longitude}</p>
            )}

            <div className="actions">
              <button className="button" type="submit" disabled={isLoading}>Binamı değerlendir</button>
              <button
                className="button button-plain"
                type="button"
                disabled={isLoading}
                onClick={() => {
                  setGeneralError("");
                  setFormStep(1);
                }}
              >
                Konumu değiştir
              </button>
            </div>
          </form>
        )}

        {isAnalyzing && (
          <div className="analysis" aria-live="polite">
            <h3 tabIndex={-1} ref={stageRef}>Binanız değerlendiriliyor…</h3>
            <Seismograph street={street} className="trace" />
            <ul>
              {ANALYSIS_LINES.map((line, index) => (
                <li key={line} className={analysisStep > index ? "is-on" : undefined}>{line}</li>
              ))}
            </ul>
          </div>
        )}

        {formStep === 3 && evaluationResult && (
          <div className="result">
            <div className="result-head">
              <GradePlate grade={evaluationResult.safetyGrade} size="lg" />
              <div>
                <h3 tabIndex={-1} ref={stageRef}>{grade.text}</h3>
                {Number.isFinite(percentage) && (
                  <p className="result-score">Güvenlik puanı 100 üzerinden {percentage}</p>
                )}
              </div>
            </div>

            <ol className="scale" aria-label={`Not ölçeği, A en güvenli, F en riskli. Binanız: ${evaluationResult.safetyGrade}`}>
              {GRADE_LETTERS.map((letter, index) => (
                <li
                  key={letter}
                  className={letter === evaluationResult.safetyGrade ? "is-current" : undefined}
                  style={{ "--plate": GRADES[letter].color, "--plate-ink": GRADES[letter].ink, "--i": index }}
                >
                  {letter}
                </li>
              ))}
            </ol>

            <p className="result-advice">{evaluationResult.evaluationNotes || grade.recommendation}</p>

            <dl className="facts">
              <div>
                <dt>Konum</dt>
                <dd>{evaluationResult.input.locationText}</dd>
              </div>
              <div>
                <dt>Yapım yılı</dt>
                <dd>{evaluationResult.input.yearBuilt}</dd>
              </div>
              <div>
                <dt>Kat sayısı</dt>
                <dd>{evaluationResult.input.floorCount}</dd>
              </div>
              {evaluationResult.nearestAssemblyArea && (
                <div>
                  <dt>En yakın toplanma alanı</dt>
                  <dd>{evaluationResult.nearestAssemblyArea}</dd>
                </div>
              )}
            </dl>

            <p className="field-hint">Bu bir ön değerlendirmedir, resmi risk tespit raporunun yerini tutmaz.</p>

            <div className="actions">
              <button className="button" type="button" onClick={() => window.print()}>Raporu yazdır</button>
              <button
                className="button button-plain"
                type="button"
                onClick={() => {
                  setFormStep(1);
                  setGeneralError("");
                  setFieldErrors({});
                }}
              >
                Başka bina değerlendir
              </button>
            </div>
            <p className="field-hint">PDF için yazdırma penceresinde hedef olarak “PDF olarak kaydet”i seçin.</p>
          </div>
        )}
      </div>

      <div className={`assess-scene ${hasYear ? "" : "is-empty"}`} aria-hidden="true">
        <Building
          year={hasYear ? yearBuilt : 1987}
          floors={floorCount || 5}
          ghost={!hasYear}
          street={street}
          main
          viewHeight={400}
        />
      </div>

      {formStep === 3 && evaluationResult && createPortal(
        <PrintReport evaluationResult={evaluationResult} />,
        document.body
      )}
    </div>
  );
}

export default AddressForm;
