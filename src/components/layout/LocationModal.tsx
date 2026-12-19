import React, { useState } from 'react';
import { MapPin, CheckCircle2, AlertTriangle, Navigation, Clock } from 'lucide-react';
import { Modal } from '../ui/Modal';
import { useStore } from '../../contexts/StoreContext';
import { useLanguage } from '../../contexts/LanguageContext';

export const LocationModal: React.FC = () => {
  const {
    settings,
    deliveryLocation,
    setDeliveryLocation,
    locationModalOpen,
    setLocationModalOpen,
    showToast,
  } = useStore();
  const { lang } = useLanguage();
  const [pincode, setPincode] = useState('');
  const [error, setError] = useState('');

  const handleCheckPincode = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = pincode.replace(/\D/g, '');
    if (cleaned.length !== 6) {
      setError(lang === 'mr' ? 'कृपया ६ अंकी पिनकोड टाका.' : 'Please enter a valid 6-digit pincode.');
      return;
    }
    setError('');
    const matchedArea = settings.popularAreas.find((a) => a.pincode === cleaned);
    const isServiceable = settings.serviceablePincodes.includes(cleaned);
    if (isServiceable) {
      const loc = {
        area: matchedArea?.name || `Pandharkawada ${cleaned}`,
        pincode: cleaned,
        distanceKm: matchedArea?.distanceKm ?? 2.8,
        etaMins: matchedArea?.etaMins ?? 25,
        isServiceable: true,
      };
      setDeliveryLocation(loc);
      showToast(`Delivering to ${loc.area} in ~${loc.etaMins} mins`);
      setLocationModalOpen(false);
    } else {
      setError(
        lang === 'mr'
          ? `माफ करा, आम्ही सध्या फक्त ${settings.deliveryRadiusKm} किमी परिसरात डिलिव्हरी करतो.`
          : `Sorry, ${cleaned} is outside our ${settings.deliveryRadiusKm} km express delivery zone.`
      );
    }
  };

  const handleSelectArea = (area: StoreArea) => {
    const isServiceable =
      area.distanceKm <= settings.deliveryRadiusKm ||
      settings.serviceablePincodes.includes(area.pincode);
    setDeliveryLocation({
      area: area.name,
      pincode: area.pincode,
      distanceKm: area.distanceKm,
      etaMins: area.etaMins,
      isServiceable,
    });
    if (isServiceable) {
      showToast(`Delivery set to ${area.name} (${area.etaMins} mins)`);
    } else {
      showToast(`${area.name} has extended slot delivery only`, 'info');
    }
    setLocationModalOpen(false);
  };

  type StoreArea = (typeof settings.popularAreas)[number];

  return (
    <Modal
      open={locationModalOpen}
      onClose={() => setLocationModalOpen(false)}
      title={lang === 'mr' ? 'डिलिव्हरी ठिकाण निवडा' : 'Choose Your Delivery Area'}
      subtitle={
        lang === 'mr'
          ? `${settings.deliveryRadiusKm} किमी परिसरात जलद डिलिव्हरी उपलब्ध`
          : `Express delivery within ${settings.deliveryRadiusKm} km of our Library Rd, Pandharkawada store`
      }
      maxWidthClass="max-w-md"
    >
      <form onSubmit={handleCheckPincode} className="flex gap-2">
        <div className="relative flex-1">
          <MapPin className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-forest-600" />
          <input
            type="text"
            inputMode="numeric"
            maxLength={6}
            value={pincode}
            onChange={(e) => setPincode(e.target.value)}
            placeholder={lang === 'mr' ? 'पिनकोड टाका (उदा. 445302)' : 'Enter pincode (e.g. 445302)'}
            className="h-11 w-full rounded-2xl border border-cream-300 bg-cream-50 pl-10 pr-3 text-sm font-medium outline-none transition focus:border-forest-600 focus:bg-white"
          />
        </div>
        <button
          type="submit"
          className="h-11 rounded-2xl bg-forest-700 px-5 text-sm font-bold text-cream-50 transition hover:bg-forest-800"
        >
          {lang === 'mr' ? 'तपासा' : 'Check'}
        </button>
      </form>

      {error && (
        <div className="mt-3 flex items-start gap-2 rounded-2xl border border-amber-200 bg-amber-50 p-3 text-xs font-medium text-amber-800">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="mt-5">
        <p className="mb-2.5 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-ink-muted">
          <Navigation className="h-3.5 w-3.5 text-forest-600" />
          {lang === 'mr' ? 'जवळील परिसर' : 'Nearby Neighbourhoods'}
        </p>
        <div className="space-y-2">
          {settings.popularAreas.map((area) => {
            const active = deliveryLocation.area === area.name;
            const express = area.distanceKm <= settings.deliveryRadiusKm;
            return (
              <button
                key={area.name}
                type="button"
                onClick={() => handleSelectArea(area)}
                className={`flex w-full items-center justify-between rounded-2xl border p-3.5 text-left transition ${
                  active
                    ? 'border-forest-700 bg-forest-50'
                    : 'border-cream-200 bg-white hover:border-forest-300 hover:bg-cream-50'
                }`}
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-ink">{area.name}</span>
                    <span className="text-xs text-ink-muted">{area.pincode}</span>
                  </div>
                  <div className="mt-0.5 flex items-center gap-2 text-xs text-ink-muted">
                    <span>{area.distanceKm} km away</span>
                    <span>•</span>
                    <span className={`inline-flex items-center gap-1 font-semibold ${express ? 'text-forest-700' : 'text-amber-600'}`}>
                      <Clock className="h-3 w-3" />
                      {area.etaMins} mins {express ? '(Express)' : '(Slot only)'}
                    </span>
                  </div>
                </div>
                {active && <CheckCircle2 className="h-5 w-5 shrink-0 text-forest-700" />}
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-5 rounded-2xl bg-cream-100 p-3.5 text-xs text-ink-muted">
        <p className="font-semibold text-forest-800">Serviceable Pincodes</p>
        <p className="mt-1">{settings.serviceablePincodes.join(' • ')}</p>
      </div>
    </Modal>
  );
};
