
import React, { useState, useRef } from 'react';
import { 
  Zap, 
  Fuel, 
  Trash2, 
  Truck, 
  Camera, 
  Upload, 
  Info, 
  CheckCircle2, 
  Loader2, 
  Sparkles,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import { User, DataCategory, Department, EmissionScope, SubmissionRecord } from '../types';
import { CATEGORY_CONFIG, SCHEDULE_WASTE_CODES, MONTHS } from '../constants';
import { analyzeDocument } from '../services/geminiService';

interface SubmitterViewProps {
  user: User;
  onSubmit: (record: SubmissionRecord) => void;
}

export const SubmitterView: React.FC<SubmitterViewProps> = ({ user, onSubmit }) => {
  const [step, setStep] = useState<'category' | 'form' | 'success'>('category');
  const [category, setCategory] = useState<DataCategory | null>(null);
  const [month, setMonth] = useState(`${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, '0')}`);
  const [location, setLocation] = useState('Factory A');
  const [evidence, setEvidence] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Form Fields State
  const [formData, setFormData] = useState<any>({
    fuelType: 'Diesel',
    usageCategory: 'Forklift',
    wasteType: 'General',
    disposalMethod: 'Landfill',
    unit: 'kg',
    transportType: 'Inbound'
  });

  const handleCategorySelect = (cat: DataCategory) => {
    setCategory(cat);
    setStep('form');
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const actualMimeType = file.type;
      const reader = new FileReader();
      reader.onloadend = async () => {
        const fullBase64 = reader.result as string;
        setEvidence(fullBase64);
        
        if (category) {
          setIsAnalyzing(true);
          // Strip the "data:mimeType;base64," prefix for the API call
          const base64Data = fullBase64.split(',')[1];
          const result = await analyzeDocument(base64Data, actualMimeType, category);
          setIsAnalyzing(false);
          
          if (result.value) {
            if (category === DataCategory.ELECTRICITY) {
              setFormData(prev => ({ ...prev, consumption: result.value, period: result.period || prev.period }));
            } else if (category === DataCategory.FUEL || category === DataCategory.WASTE) {
              setFormData(prev => ({ ...prev, quantity: result.value }));
            }
          }
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!category || !evidence) return;

    const record: SubmissionRecord = {
      id: Math.random().toString(36).substr(2, 9),
      userId: user.name,
      userName: user.name,
      department: user.department,
      month,
      category,
      scope: CATEGORY_CONFIG[category].scope,
      data: { ...formData, location },
      evidenceUrl: evidence,
      timestamp: new Date().toISOString(),
      isLocked: false
    };

    onSubmit(record);
    setStep('success');
  };

  const resetForm = () => {
    setStep('category');
    setCategory(null);
    setEvidence(null);
    setFormData({
      fuelType: 'Diesel',
      usageCategory: 'Forklift',
      wasteType: 'General',
      disposalMethod: 'Landfill',
      unit: 'kg',
      transportType: 'Inbound'
    });
  };

  if (step === 'success') {
    return (
      <div className="max-w-md mx-auto py-12 text-center animate-in fade-in zoom-in">
        <div className="bg-emerald-100 text-emerald-600 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
          <CheckCircle2 className="w-10 h-10" />
        </div>
        <h2 className="text-2xl font-bold text-slate-900 mb-2">Submission Successful!</h2>
        <p className="text-slate-500 mb-8">Data recorded and evidence attached for auditing. Past months will be locked after the 10th of next month.</p>
        <button 
          onClick={resetForm}
          className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 px-8 rounded-xl transition-all"
        >
          Make Another Submission
        </button>
      </div>
    );
  }

  if (step === 'form' && category) {
    const config = CATEGORY_CONFIG[category];
    return (
      <div className="animate-in slide-in-from-right-4 duration-300">
        <button 
          onClick={() => setStep('category')}
          className="flex items-center gap-1 text-slate-500 hover:text-slate-800 mb-6 font-medium transition-all"
        >
          <ChevronLeft className="w-4 h-4" /> Back to Categories
        </button>

        <div className={`p-6 rounded-3xl border-2 ${config.borderColor} ${config.bgColor} mb-8 flex items-center gap-4`}>
          <div className={`p-4 rounded-2xl bg-white shadow-sm`}>
            {category === DataCategory.ELECTRICITY && <Zap className={config.color} />}
            {category === DataCategory.FUEL && <Fuel className={config.color} />}
            {category === DataCategory.WASTE && <Trash2 className={config.color} />}
            {category === DataCategory.LOGISTICS && <Truck className={config.color} />}
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-900">{config.label}</h2>
            <p className="text-slate-600 font-medium">{config.scope} Reporting</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8 bg-white p-6 md:p-8 rounded-3xl border border-slate-100 shadow-xl shadow-slate-200/50">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-2">Reporting Month</label>
              <input 
                type="month" 
                required
                value={month}
                onChange={e => setMonth(e.target.value)}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none text-black"
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-2">Location / Dept</label>
              <select 
                value={location}
                onChange={e => setLocation(e.target.value)}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none text-black"
              >
                <option>Factory A</option>
                <option>Factory B</option>
                <option>Main Office</option>
                <option>Warehouse</option>
              </select>
            </div>
          </div>

          <div className="border-t border-slate-100 pt-6">
            <h3 className="font-bold text-slate-900 mb-4 flex items-center gap-2">
              Operational Metrics
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {category === DataCategory.ELECTRICITY && (
                <>
                  <div className="relative">
                    <label className="block text-sm font-bold text-slate-700 mb-2">Total Electricity Consumption (kWh)</label>
                    <input 
                      type="number" 
                      required
                      value={formData.consumption || ''}
                      onChange={e => setFormData({ ...formData, consumption: e.target.value })}
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none pr-12 text-black"
                      placeholder="0.00"
                    />
                    <span className="absolute bottom-3.5 right-4 text-slate-400 font-bold text-sm">kWh</span>
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">Billing Period (Optional)</label>
                    <input 
                      type="text" 
                      value={formData.period || ''}
                      onChange={e => setFormData({ ...formData, period: e.target.value })}
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none text-black"
                      placeholder="e.g. 1st - 31st"
                    />
                  </div>
                </>
              )}

              {category === DataCategory.FUEL && (
                <>
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">Fuel Type</label>
                    <select 
                      value={formData.fuelType}
                      onChange={e => setFormData({ ...formData, fuelType: e.target.value })}
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none text-black"
                    >
                      <option>Diesel</option>
                      <option>Petrol</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">Usage Category</label>
                    <select 
                      value={formData.usageCategory}
                      onChange={e => setFormData({ ...formData, usageCategory: e.target.value })}
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none text-black"
                    >
                      <option>Forklift</option>
                      <option>Generator</option>
                      <option>Company Vehicle</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">Quantity (Litres)</label>
                    <input 
                      type="number" 
                      required
                      value={formData.quantity || ''}
                      onChange={e => setFormData({ ...formData, quantity: e.target.value })}
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none text-black"
                    />
                  </div>
                </>
              )}

              {category === DataCategory.WASTE && (
                <>
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">Waste Type</label>
                    <select 
                      value={formData.wasteType}
                      onChange={e => setFormData({ ...formData, wasteType: e.target.value })}
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none text-black"
                    >
                      <option>Latex waste</option>
                      <option>Sludge</option>
                      <option>General</option>
                      <option>Scheduled Waste</option>
                    </select>
                  </div>
                  {formData.wasteType === 'Scheduled Waste' && (
                    <div>
                      <label className="block text-sm font-bold text-slate-700 mb-2">Scheduled Waste Code</label>
                      <select 
                        required
                        value={formData.swCode || ''}
                        onChange={e => setFormData({ ...formData, swCode: e.target.value })}
                        className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none text-black"
                      >
                        <option value="">Select Code</option>
                        {SCHEDULE_WASTE_CODES.map(code => <option key={code} value={code}>{code}</option>)}
                      </select>
                    </div>
                  )}
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">Quantity</label>
                    <div className="flex gap-2">
                      <input 
                        type="number" 
                        required
                        className="flex-1 px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none text-black"
                        value={formData.quantity || ''}
                        onChange={e => setFormData({ ...formData, quantity: e.target.value })}
                      />
                      <select 
                        className="w-24 px-2 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none text-black"
                        value={formData.unit}
                        onChange={e => setFormData({ ...formData, unit: e.target.value })}
                      >
                        <option>kg</option>
                        <option>tonne</option>
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">Disposal Method</label>
                    <select 
                      value={formData.disposalMethod}
                      onChange={e => setFormData({ ...formData, disposalMethod: e.target.value })}
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none text-black"
                    >
                      <option>Landfill</option>
                      <option>Recycler</option>
                      <option>Recovery</option>
                    </select>
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-sm font-bold text-slate-700 mb-2">Waste Contractor Name</label>
                    <input 
                      type="text" 
                      required
                      value={formData.contractor || ''}
                      onChange={e => setFormData({ ...formData, contractor: e.target.value })}
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none text-black"
                      placeholder="e.g. Enviro-Waste Solutions"
                    />
                  </div>
                </>
              )}

              {category === DataCategory.LOGISTICS && (
                <>
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">Transport Type</label>
                    <select 
                      value={formData.transportType}
                      onChange={e => setFormData({ ...formData, transportType: e.target.value })}
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none text-black"
                    >
                      <option>Inbound</option>
                      <option>Outbound</option>
                      <option>Courier</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">Distance (km) - Optional</label>
                    <input 
                      type="number" 
                      value={formData.distance || ''}
                      onChange={e => setFormData({ ...formData, distance: e.target.value })}
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none text-black"
                      placeholder="Enter distance if known"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-sm font-bold text-slate-700 mb-2">Fuel Type (if known)</label>
                    <input 
                      type="text" 
                      value={formData.logisticsFuel || ''}
                      onChange={e => setFormData({ ...formData, logisticsFuel: e.target.value })}
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none text-black"
                      placeholder="e.g. Diesel / CNG / Electric"
                    />
                  </div>
                </>
              )}
            </div>
          </div>

          <div className="border-t border-slate-100 pt-6">
            <label className="block text-sm font-bold text-slate-700 mb-2">Supporting Document (Mandatory Evidence)</label>
            <div 
              onClick={() => fileInputRef.current?.click()}
              className={`
                border-2 border-dashed rounded-2xl p-8 flex flex-col items-center justify-center cursor-pointer transition-all
                ${evidence ? 'border-emerald-500 bg-emerald-50' : 'border-slate-200 hover:border-emerald-400 hover:bg-slate-50'}
              `}
            >
              {isAnalyzing ? (
                <div className="flex flex-col items-center gap-4">
                  <Loader2 className="w-10 h-10 text-emerald-600 animate-spin" />
                  <div className="flex items-center gap-2 text-emerald-700 animate-pulse">
                    <Sparkles className="w-4 h-4" />
                    <span className="font-bold">Analyzing document with Gemini AI...</span>
                  </div>
                </div>
              ) : evidence ? (
                <div className="flex flex-col items-center">
                  <div className="w-20 h-20 rounded-xl overflow-hidden mb-3 border-2 border-emerald-500 shadow-lg">
                    <img src={evidence} alt="Evidence" className="w-full h-full object-cover" />
                  </div>
                  <span className="text-emerald-700 font-bold flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4" />
                    Evidence Attached
                  </span>
                  <p className="text-xs text-emerald-600 mt-1">Click to change file</p>
                </div>
              ) : (
                <>
                  <Upload className="w-10 h-10 text-slate-400 mb-3" />
                  <p className="text-slate-900 font-bold">Click to upload bill/invoice</p>
                  <p className="text-sm text-slate-500">Files are encrypted and stored for audit</p>
                </>
              )}
            </div>
            <input 
              type="file" 
              ref={fileInputRef} 
              className="hidden" 
              accept="image/*,application/pdf"
              onChange={handleFileUpload}
            />
          </div>

          <div className="pt-4 flex flex-col gap-4">
            <button 
              type="submit"
              disabled={!evidence || isAnalyzing}
              className={`w-full font-bold py-4 rounded-xl shadow-lg transition-all flex items-center justify-center gap-2 ${evidence && !isAnalyzing ? 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-emerald-200' : 'bg-slate-100 text-slate-400 cursor-not-allowed'}`}
            >
              Verify & Submit Record
              <CheckCircle2 className="w-5 h-5" />
            </button>
            <p className="text-center text-xs text-slate-400 font-medium italic">
              "By submitting, you confirm this data is accurate for ESG reporting."
            </p>
          </div>
        </form>
      </div>
    );
  }

  return (
    <div className="animate-in fade-in duration-500">
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold text-slate-900 mb-2">Data Collection</h1>
        <p className="text-slate-500 text-lg">Select category to report monthly operational data.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        {Object.entries(CATEGORY_CONFIG).map(([key, config]) => (
          <button
            key={key}
            onClick={() => handleCategorySelect(key as DataCategory)}
            className={`
              p-8 rounded-[2rem] border-2 bg-white text-left transition-all group relative overflow-hidden
              ${config.borderColor} hover:shadow-2xl hover:shadow-slate-200 hover:-translate-y-1
            `}
          >
            <div className={`p-5 rounded-2xl ${config.bgColor} w-fit mb-6 transition-transform group-hover:scale-110 duration-300`}>
              {key === DataCategory.ELECTRICITY && <Zap className={`w-8 h-8 ${config.color}`} />}
              {key === DataCategory.FUEL && <Fuel className={`w-8 h-8 ${config.color}`} />}
              {key === DataCategory.WASTE && <Trash2 className={`w-8 h-8 ${config.color}`} />}
              {key === DataCategory.LOGISTICS && <Truck className={`w-8 h-8 ${config.color}`} />}
            </div>
            <h3 className="text-2xl font-bold text-slate-900 mb-1">{config.label}</h3>
            <p className="text-slate-500 font-medium mb-4">{config.scope}</p>
            <div className="flex items-center text-emerald-600 font-bold text-sm">
              Start Submission <ChevronRight className="w-4 h-4 ml-1" />
            </div>
          </button>
        ))}
      </div>

      <div className="mt-12 p-6 bg-slate-900 rounded-3xl text-white shadow-xl flex items-center gap-6">
        <div className="bg-emerald-500 p-4 rounded-2xl hidden md:block">
          <Sparkles className="w-8 h-8 text-white" />
        </div>
        <div>
          <h4 className="font-bold text-lg mb-1">Gemini Smart Scan Activated</h4>
          <p className="text-slate-300 text-sm">
            Upload any electricity bill or diesel receipt. Our AI will automatically extract consumption figures and billing periods to save you time.
          </p>
        </div>
      </div>
    </div>
  );
};
