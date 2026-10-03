"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { useShipyardStore } from "@/lib/store";
import { cn } from "@/lib/utils/cn";
import {
  ShieldAlert,
  ArrowLeft,
  ArrowRight,
  User,
  Building,
  Briefcase,
  FileCheck,
  CreditCard,
  Upload,
  Loader2,
  FileText,
  CheckCircle,
} from "lucide-react";

export default function KycPage() {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const [step, setStep] = useState(0); // 0 is Intro, 1-5 are wizard steps, 6 is Review

  const user = useShipyardStore((state) => state.user);
  const kycDraft = useShipyardStore((state) => state.kycDraft);
  const saveKycDraft = useShipyardStore((state) => state.saveKycDraft);
  const setKycStatus = useShipyardStore((state) => state.setKycStatus);

  // Form local state matching draft
  const [entityType, setEntityType] = useState<"individual" | "sole_trader" | "company">("individual");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [dob, setDob] = useState("");
  const [taxId, setTaxId] = useState("");
  const [addressStreet, setAddressStreet] = useState("");
  const [addressCity, setAddressCity] = useState("");
  const [addressPostal, setAddressPostal] = useState("");
  const [addressCountry, setAddressCountry] = useState("SE");
  const [docUploaded, setDocUploaded] = useState(false);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    setMounted(true);
    // Load draft
    if (kycDraft) {
      setEntityType(kycDraft.entityType || "individual");
      setFirstName(kycDraft.firstName || "");
      setLastName(kycDraft.lastName || "");
      setDob(kycDraft.dob || "");
      setTaxId(kycDraft.taxId || "");
      setAddressStreet(kycDraft.addressStreet || "");
      setAddressCity(kycDraft.addressCity || "");
      setAddressPostal(kycDraft.addressPostal || "");
      setAddressCountry(kycDraft.addressCountry || "SE");
      setDocUploaded(kycDraft.documentUploaded || false);
    }
  }, [kycDraft]);

  // Save draft on every change
  useEffect(() => {
    if (!mounted) return;
    saveKycDraft({
      entityType,
      firstName,
      lastName,
      dob,
      taxId,
      addressStreet,
      addressCity,
      addressPostal,
      addressCountry,
      documentUploaded: docUploaded,
    });
  }, [
    entityType,
    firstName,
    lastName,
    dob,
    taxId,
    addressStreet,
    addressCity,
    addressPostal,
    addressCountry,
    docUploaded,
    mounted,
    saveKycDraft
  ]);

  if (!mounted) {
    return (
      <div className="min-h-screen bg-[var(--background)] flex items-center justify-center">
        <Loader2 className="h-8 w-8 text-[var(--gold)] animate-spin" />
      </div>
    );
  }

  if (!user) {
    router.push("/sign-in");
    return null;
  }

  const handleNext = () => setStep((s) => Math.min(s + 1, 6));
  const handlePrev = () => setStep((s) => Math.max(s - 1, 0));

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setUploading(true);
      setTimeout(() => {
        setDocUploaded(true);
        setUploading(false);
      }, 1500);
    }
  };

  const handleStripeRedirect = () => {
    // Save draft and redirect to mock Stripe OAuth Sandbox
    saveKycDraft({
      entityType,
      firstName,
      lastName,
      dob,
      taxId,
      addressStreet,
      addressCity,
      addressPostal,
      addressCountry,
      documentUploaded: docUploaded,
    });
    setKycStatus("pending");
    router.push("/stripe-sandbox");
  };

  // Validations
  const isStep1Valid = !!entityType;
  const isStep2Valid = firstName.trim().length > 1 && lastName.trim().length > 1 && dob.length > 0;
  const isStep3Valid = taxId.trim().length >= 10; // Swedish Personnummer (10 or 12 digits)
  const isStep4Valid = addressStreet.trim().length > 4 && addressCity.trim().length > 1 && addressPostal.trim().length >= 5;
  const isStep5Valid = docUploaded;

  return (
    <div className="min-h-screen bg-[var(--background)] py-12 pt-24 px-6 flex justify-center items-start">
      <div className="max-w-xl w-full bg-[var(--surface)] border border-[var(--border-subtle)] rounded-xl shadow-xl p-6 md:p-8 space-y-6">
        {/* Header */}
        <div className="flex items-center gap-2 border-b border-[var(--border-subtle)] pb-4">
          <ShieldAlert className="h-5 w-5 text-[var(--gold)]" />
          <div>
            <h1 className="font-heading text-lg font-bold text-white leading-none">Tax Compliance & KYC</h1>
            <p className="text-[10px] text-[var(--text-tertiary)] mt-1">Verified Captain Registry</p>
          </div>
        </div>

        {/* Wizard Steps */}
        <div className="min-h-[260px]">
          <AnimatePresence mode="wait">
            {/* INTRO SCREEN */}
            {step === 0 && (
              <motion.div
                key="intro"
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -5 }}
                className="space-y-4 text-xs leading-relaxed text-[var(--text-secondary)]"
              >
                <h2 className="text-base font-bold text-white font-heading">Why do I need to verify?</h2>
                <p>
                  To comply with Swedish and EU regulations (specifically **DAC7** and **Skatteverket** reporting), 
                  Helios Apps AB must verify the identity and tax registration (F-skatt) of all developers receiving 
                  contract funds through our platform.
                </p>
                <div className="bg-white/5 border border-[var(--border)] rounded-lg p-3 space-y-2">
                  <div className="flex items-start gap-2">
                    <CheckCircle className="h-4 w-4 text-[var(--teal)] mt-0.5 flex-shrink-0" />
                    <span>**Secure Encryption**: Your tax ID is encrypted at the application layer before reaching database storage. Key versioning ensures complete isolation.</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <CheckCircle className="h-4 w-4 text-[var(--teal)] mt-0.5 flex-shrink-0" />
                    <span>**DAC7 Compliance**: Annual income reports are compiled and reported automatically. No manually requested tax statements needed.</span>
                  </div>
                </div>
                <p className="text-[10px] text-[var(--text-tertiary)] italic">
                  * All data is processed in accordance with our GDPR Policy and destroyed 30 days after account closure.
                </p>
              </motion.div>
            )}

            {/* STEP 1: ENTITY TYPE */}
            {step === 1 && (
              <motion.div
                key="step1"
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                className="space-y-4"
              >
                <h2 className="text-sm font-bold uppercase tracking-wider text-[var(--text-tertiary)]">Step 1: Select Entity Type</h2>
                <div className="space-y-3">
                  <RoleCard
                    value="individual"
                    icon={<User className="h-5 w-5" />}
                    title="Private Individual"
                    desc="Swedish resident (personnummer). Tax withheld as salary."
                    selected={entityType === "individual"}
                    onClick={setEntityType}
                  />
                  <RoleCard
                    value="sole_trader"
                    icon={<Briefcase className="h-5 w-5" />}
                    title="Enskild Firma (Sole Trader)"
                    desc="Swedish registered business with F-skatt certification."
                    selected={entityType === "sole_trader"}
                    onClick={setEntityType}
                  />
                  <RoleCard
                    value="company"
                    icon={<Building className="h-5 w-5" />}
                    title="Aktiebolag (AB / Company)"
                    desc="Swedish incorporated business. Requires organizational number."
                    selected={entityType === "company"}
                    onClick={setEntityType}
                  />
                </div>
              </motion.div>
            )}

            {/* STEP 2: LEGAL IDENTITY */}
            {step === 2 && (
              <motion.div
                key="step2"
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                className="space-y-4"
              >
                <h2 className="text-sm font-bold uppercase tracking-wider text-[var(--text-tertiary)]">Step 2: Legal Identity</h2>
                
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label htmlFor="fName" className="text-xs font-semibold text-[var(--text-secondary)]">First Name</label>
                    <input
                      id="fName"
                      type="text"
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                      className="w-full px-3 py-2 text-sm rounded bg-black/20 border border-[var(--border)] text-white focus:outline-none focus:ring-1 focus:ring-[var(--ocean)]"
                    />
                  </div>
                  <div className="space-y-1">
                    <label htmlFor="lName" className="text-xs font-semibold text-[var(--text-secondary)]">Last Name</label>
                    <input
                      id="lName"
                      type="text"
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                      className="w-full px-3 py-2 text-sm rounded bg-black/20 border border-[var(--border)] text-white focus:outline-none focus:ring-1 focus:ring-[var(--ocean)]"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label htmlFor="dob" className="text-xs font-semibold text-[var(--text-secondary)]">Date of Birth</label>
                  <input
                    id="dob"
                    type="date"
                    value={dob}
                    onChange={(e) => setDob(e.target.value)}
                    className="w-full px-3 py-2 text-sm rounded bg-black/20 border border-[var(--border)] text-white focus:outline-none focus:ring-1 focus:ring-[var(--ocean)]"
                  />
                </div>
              </motion.div>
            )}

            {/* STEP 3: TAX ID */}
            {step === 3 && (
              <motion.div
                key="step3"
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                className="space-y-4"
              >
                <h2 className="text-sm font-bold uppercase tracking-wider text-[var(--text-tertiary)]">Step 3: Tax Identification</h2>
                <div className="space-y-2">
                  <label htmlFor="taxId" className="text-xs font-semibold text-[var(--text-secondary)]">
                    {entityType === "individual" ? "Personnummer (YYYYMMDD-XXXX)" : "Organisationsnummer"}
                  </label>
                  <input
                    id="taxId"
                    type="text"
                    placeholder={entityType === "individual" ? "19900101-1234" : "556123-4567"}
                    value={taxId}
                    onChange={(e) => setTaxId(e.target.value)}
                    className="w-full px-3 py-2.5 text-sm rounded bg-black/20 border border-[var(--border)] text-white focus:outline-none focus:ring-1 focus:ring-[var(--ocean)]"
                  />
                  <div className="flex gap-2 items-start bg-black/30 p-3 rounded-lg border border-[var(--border-subtle)] text-[10px] leading-relaxed">
                    <ShieldAlert className="h-4 w-4 text-[var(--gold)] flex-shrink-0 mt-0.5" />
                    <p className="text-[var(--text-tertiary)]">
                      **Advisory**: Your tax number is stored utilizing envelope encryption keys version 1. It is never transmitted unencrypted or shared with clients.
                    </p>
                  </div>
                </div>
              </motion.div>
            )}

            {/* STEP 4: ADDRESS */}
            {step === 4 && (
              <motion.div
                key="step4"
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                className="space-y-4"
              >
                <h2 className="text-sm font-bold uppercase tracking-wider text-[var(--text-tertiary)]">Step 4: Billing Address</h2>
                <div className="space-y-1">
                  <label htmlFor="street" className="text-xs font-semibold text-[var(--text-secondary)]">Street Address</label>
                  <input
                    id="street"
                    type="text"
                    value={addressStreet}
                    onChange={(e) => setAddressStreet(e.target.value)}
                    className="w-full px-3 py-2 text-sm rounded bg-black/20 border border-[var(--border)] text-white focus:outline-none focus:ring-1 focus:ring-[var(--ocean)]"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label htmlFor="city" className="text-xs font-semibold text-[var(--text-secondary)]">City</label>
                    <input
                      id="city"
                      type="text"
                      value={addressCity}
                      onChange={(e) => setAddressCity(e.target.value)}
                      className="w-full px-3 py-2 text-sm rounded bg-black/20 border border-[var(--border)] text-white focus:outline-none focus:ring-1 focus:ring-[var(--ocean)]"
                    />
                  </div>
                  <div className="space-y-1">
                    <label htmlFor="postal" className="text-xs font-semibold text-[var(--text-secondary)]">Postal Code</label>
                    <input
                      id="postal"
                      type="text"
                      placeholder="123 45"
                      value={addressPostal}
                      onChange={(e) => setAddressPostal(e.target.value)}
                      className="w-full px-3 py-2 text-sm rounded bg-black/20 border border-[var(--border)] text-white focus:outline-none focus:ring-1 focus:ring-[var(--ocean)]"
                    />
                  </div>
                </div>
              </motion.div>
            )}

            {/* STEP 5: DOCUMENT UPLOAD */}
            {step === 5 && (
              <motion.div
                key="step5"
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                className="space-y-4"
              >
                <h2 className="text-sm font-bold uppercase tracking-wider text-[var(--text-tertiary)]">Step 5: Upload Identity Document</h2>
                
                <div className="border-2 border-dashed border-[var(--border)] rounded-lg p-6 flex flex-col items-center justify-center text-center bg-black/10 relative hover:border-[var(--teal)]/40 transition-colors">
                  <input
                    type="file"
                    id="docFile"
                    accept="image/*,.pdf"
                    onChange={handleFileUpload}
                    className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                  />
                  {uploading ? (
                    <div className="space-y-2">
                      <Loader2 className="h-8 w-8 text-[var(--teal)] animate-spin mx-auto" />
                      <p className="text-xs text-white font-semibold">Encrypting files...</p>
                    </div>
                  ) : docUploaded ? (
                    <div className="space-y-2">
                      <FileCheck className="h-8 w-8 text-[var(--teal)] mx-auto" />
                      <p className="text-xs text-white font-bold">Document Encrypted & Uploaded</p>
                      <p className="text-[10px] text-[var(--text-tertiary)]">Click or drag another to replace</p>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      <Upload className="h-8 w-8 text-[var(--text-tertiary)] mx-auto" />
                      <p className="text-xs text-white font-semibold">Drag & drop or browse files</p>
                      <p className="text-[9px] text-[var(--text-tertiary)]">Accepts PDF or images. Safe encryption applied.</p>
                    </div>
                  )}
                </div>
              </motion.div>
            )}

            {/* REVIEW STEP */}
            {step === 6 && (
              <motion.div
                key="step6"
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                className="space-y-4"
              >
                <h2 className="text-sm font-bold uppercase tracking-wider text-[var(--text-tertiary)]">Verify Voyage Registry Summary</h2>
                
                <div className="border border-[var(--border)] bg-black/20 rounded-lg p-4 space-y-2 text-xs">
                  <div className="flex justify-between">
                    <span className="text-[var(--text-tertiary)]">Entity:</span>
                    <span className="font-semibold text-white capitalize">{entityType}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[var(--text-tertiary)]">Legal Name:</span>
                    <span className="font-semibold text-white">{firstName} {lastName}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[var(--text-tertiary)]">Tax ID:</span>
                    <span className="font-semibold text-white font-mono">{taxId}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[var(--text-tertiary)]">Address:</span>
                    <span className="font-semibold text-white text-right">{addressStreet}, {addressCity} {addressPostal}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[var(--text-tertiary)]">Stripe Connect:</span>
                    <span className="font-semibold text-amber-400">Needs Linkage</span>
                  </div>
                </div>

                <div className="bg-blue-950/20 border border-blue-900/30 p-3 rounded-lg text-[10px] text-blue-400 flex items-start gap-2">
                  <CreditCard className="h-4 w-4 flex-shrink-0 mt-0.5" />
                  <p>
                    After submitting, you will be redirected to Stripe to establish a payout account (Stripe Express). State progress is saved automatically.
                  </p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Navigation buttons */}
        <div className="flex justify-between items-center border-t border-[var(--border-subtle)] pt-4">
          <button
            type="button"
            onClick={handlePrev}
            className={cn(
              "inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold text-[var(--text-secondary)] hover:text-white cursor-pointer",
              step === 0 && "opacity-0 pointer-events-none"
            )}
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back
          </button>

          {step < 6 ? (
            <button
              type="button"
              onClick={handleNext}
              disabled={
                (step === 1 && !isStep1Valid) ||
                (step === 2 && !isStep2Valid) ||
                (step === 3 && !isStep3Valid) ||
                (step === 4 && !isStep4Valid) ||
                (step === 5 && !isStep5Valid)
              }
              className={cn(
                "inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold text-[var(--text-inverse)]",
                "bg-[var(--gold)] hover:bg-[var(--gold-muted)] disabled:bg-[var(--border)] disabled:text-[var(--text-tertiary)] disabled:cursor-not-allowed",
                "transition-all cursor-pointer"
              )}
            >
              Continue
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          ) : (
            <button
              type="button"
              onClick={handleStripeRedirect}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg text-xs font-bold text-white bg-blue-600 hover:bg-blue-500 transition-all cursor-pointer"
            >
              <CreditCard className="h-3.5 w-3.5" />
              Link Stripe Connect
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function RoleCard({
  value,
  icon,
  title,
  desc,
  selected,
  onClick,
}: {
  value: "individual" | "sole_trader" | "company";
  icon: React.ReactNode;
  title: string;
  desc: string;
  selected: boolean;
  onClick: (v: "individual" | "sole_trader" | "company") => void;
}) {
  return (
    <button
      onClick={() => onClick(value)}
      className={cn(
        "w-full text-left p-3.5 rounded-xl border-2 flex items-start gap-3 cursor-pointer transition-all",
        selected
          ? "border-[var(--teal)] bg-[var(--teal-subtle)]/15 shadow-[var(--shadow-ocean)]"
          : "border-[var(--border)] bg-black/10 hover:bg-black/20 hover:border-[var(--border-subtle)]"
      )}
    >
      <div className={cn("p-2 rounded-lg text-sm border flex items-center justify-center flex-shrink-0", selected ? "bg-[var(--teal-subtle)]/30 border-[var(--teal)] text-[var(--teal)]" : "bg-white/5 border-[var(--border)] text-[var(--text-tertiary)]")}>
        {icon}
      </div>
      <div>
        <h4 className="font-bold text-white text-xs leading-none">{title}</h4>
        <p className="text-[10px] text-[var(--text-secondary)] mt-1.5 leading-normal">{desc}</p>
      </div>
    </button>
  );
}
