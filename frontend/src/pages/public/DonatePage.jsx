import { useState } from 'react';
import { Building2, Wallet, HandHeart, Copy, Check, Terminal } from 'lucide-react';
import { ORG_INFO } from '../../utils/constants';
import { useToast } from '../../context/ToastContext';
import { PageHeader, SEO } from '../../components/common';
import { Button, Card, Modal } from '../../components/ui';

export default function DonatePage() {
  const toast = useToast();
  const [copiedKey, setCopiedKey] = useState(null);
  const [consoleMethod, setConsoleMethod] = useState(null);
  const d = ORG_INFO.donation;

  const copyText = async (label, value, key) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      toast.success(`${label} copied to clipboard!`);
      setTimeout(() => setCopiedKey(null), 2000);
    } catch {
      toast.error('Unable to copy. Please copy manually.');
    }
  };

  const CopyBtn = ({ label, value, id }) => (
    <button
      type="button"
      onClick={() => copyText(label, value, id)}
      className="ml-2 inline-flex items-center gap-1 text-xs font-bold text-sky-600 hover:text-sky-700"
      aria-label={`Copy ${label}`}
    >
      {copiedKey === id ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
      {copiedKey === id ? 'Copied' : 'Copy'}
    </button>
  );

  return (
    <>
      <SEO title="Support Us & Donate" description="Support Kalikamai Youth Society via Bank Transfer, eSewa, Khalti, or office visit." />
      <PageHeader
        badge="Make a Difference"
        title="Support Our Cause"
        nepali="हाम्रो अभियानलाई सहयोग गर्नुहोस्"
        subtitle="Your generous contribution directly funds education, healthcare camps, anti-dowry advocacy, tree plantations, and relief programs in Parsa."
      />

      <section className="section-padding bg-slate-50">
        <div className="container-app grid grid-cols-1 md:grid-cols-3 gap-6 -mt-20 relative z-10">
          <Card hover className="p-8 text-center">
            <div className="w-16 h-16 rounded-2xl bg-sky-50 text-sky-500 flex items-center justify-center mx-auto mb-5">
              <Building2 className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-bold text-slate-900">Bank Transfer</h3>
            <p className="text-sm text-slate-500 mt-1">Direct secure bank deposit.</p>
            <div className="mt-5 p-4 rounded-xl bg-slate-50 text-left text-sm space-y-2 border border-slate-100">
              <p><strong className="text-slate-800">Bank:</strong> {d.bankName}</p>
              <p><strong className="text-slate-800">Account Name:</strong> {d.accountName}</p>
              <p>
                <strong className="text-slate-800">Account No:</strong> {d.accountNumber}
                <CopyBtn label="Account Number" value={d.accountNumber} id="acc" />
              </p>
              <p><strong className="text-slate-800">Branch:</strong> {d.branch}</p>
            </div>
            <Button variant="ghost" size="sm" className="mt-4" onClick={() => setConsoleMethod('bank')}>
              <Terminal className="w-4 h-4" /> Quick Console View
            </Button>
          </Card>

          <Card hover className="p-8 text-center">
            <div className="w-16 h-16 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto mb-5">
              <Wallet className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-bold text-slate-900">Digital Wallets</h3>
            <p className="text-sm text-slate-500 mt-1">Fast transfer via eSewa or Khalti.</p>
            <div className="mt-5 p-4 rounded-xl bg-slate-50 text-left text-sm space-y-2 border border-slate-100">
              <p>
                <strong className="text-slate-800">eSewa ID:</strong> {d.esewaId}
                <CopyBtn label="eSewa ID" value={d.esewaId} id="esewa" />
              </p>
              <p>
                <strong className="text-slate-800">Khalti ID:</strong> {d.khaltiId}
                <CopyBtn label="Khalti ID" value={d.khaltiId} id="khalti" />
              </p>
              <p><strong className="text-slate-800">Name:</strong> {d.accountName}</p>
            </div>
            <Button variant="ghost" size="sm" className="mt-4" onClick={() => setConsoleMethod('wallet')}>
              <Terminal className="w-4 h-4" /> Quick Console View
            </Button>
          </Card>

          <Card hover className="p-8 text-center">
            <div className="w-16 h-16 rounded-2xl bg-amber-50 text-amber-500 flex items-center justify-center mx-auto mb-5">
              <HandHeart className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-bold text-slate-900">Office Visit</h3>
            <p className="text-sm text-slate-500 mt-1">In-person contributions welcome.</p>
            <div className="mt-5 p-4 rounded-xl bg-slate-50 text-left text-sm space-y-2 border border-slate-100">
              <p><strong className="text-slate-800">Location:</strong> {ORG_INFO.shortAddress}</p>
              <p><strong className="text-slate-800">Phone:</strong> {ORG_INFO.phone}</p>
              <p><strong className="text-slate-800">Email:</strong> {ORG_INFO.email}</p>
            </div>
            <Button variant="ghost" size="sm" className="mt-4" onClick={() => setConsoleMethod('office')}>
              <Terminal className="w-4 h-4" /> Quick Console View
            </Button>
          </Card>
        </div>

        <div className="container-app text-center mt-20">
          <h2 className="text-3xl font-extrabold text-slate-900">
            सहयोगको लागि स्क्यान गर्नुहोस्
            <span className="block text-base font-medium text-slate-500 mt-1">(Scan to Donate)</span>
          </h2>
          <p className="text-slate-500 mt-2">Scan using your eSewa or mobile banking app.</p>
          <Card className="max-w-xs mx-auto mt-8 p-6">
            <img src={d.qrImage} alt="eSewa QR Code for Kalikamai Youth Society" className="w-full rounded-2xl" />
            <div className="mt-4 pt-4 border-t border-dashed border-slate-200">
              <p className="font-bold text-slate-900">{ORG_INFO.name}</p>
              <p className="text-xs text-slate-500">Scan via eSewa or Mobile Banking</p>
            </div>
          </Card>
        </div>
      </section>

      <Modal
        open={Boolean(consoleMethod)}
        onClose={() => setConsoleMethod(null)}
        title="KYS-Donation-Console"
        subtitle="Quick copy payment reference details"
      >
        <div className="bg-slate-950 text-emerald-400 font-mono text-sm rounded-xl p-5 space-y-2 border border-slate-800">
          <p className="text-sky-400">&gt; KYS Donation System Initialized...</p>
          {consoleMethod === 'bank' && (
            <>
              <p><span className="text-amber-400">bank:</span> {d.bankName}</p>
              <p><span className="text-amber-400">account_name:</span> {d.accountName}</p>
              <p><span className="text-amber-400">account_no:</span> {d.accountNumber}</p>
              <p><span className="text-amber-400">branch:</span> {d.branch}</p>
            </>
          )}
          {consoleMethod === 'wallet' && (
            <>
              <p><span className="text-amber-400">esewa_id:</span> {d.esewaId}</p>
              <p><span className="text-amber-400">khalti_id:</span> {d.khaltiId}</p>
              <p><span className="text-amber-400">name:</span> {d.accountName}</p>
            </>
          )}
          {consoleMethod === 'office' && (
            <>
              <p><span className="text-amber-400">address:</span> {ORG_INFO.address}</p>
              <p><span className="text-amber-400">phone:</span> {ORG_INFO.phone}</p>
              <p><span className="text-amber-400">email:</span> {ORG_INFO.email}</p>
            </>
          )}
          <p className="text-slate-400 pt-2">guest@kys:~$ <span className="animate-pulse text-sky-400">_</span></p>
        </div>
        <div className="flex justify-end gap-2 mt-4">
          {consoleMethod === 'bank' && (
            <Button size="sm" onClick={() => copyText('Account Number', d.accountNumber, 'modal-bank')}>Copy Account No</Button>
          )}
          {consoleMethod === 'wallet' && (
            <Button size="sm" onClick={() => copyText('eSewa ID', d.esewaId, 'modal-esewa')}>Copy Wallet ID</Button>
          )}
          <Button variant="ghost" size="sm" onClick={() => setConsoleMethod(null)}>Close</Button>
        </div>
      </Modal>
    </>
  );
}
