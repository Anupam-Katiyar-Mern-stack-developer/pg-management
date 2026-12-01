// src/pages/public/PGDetailsPage.tsx
import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  MapPin,
  Star,
  BedDouble,
  ShieldCheck,
  CheckCircle2,
  Send,
  Building2,
  Sparkles,
  ScrollText,
} from 'lucide-react';
import { Badge, Button, Card, Input, Modal } from '../../components/common';
import { SEO } from '../../components/shared';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import {
  clearPGDetails,
  fetchPGDetailsThunk,
  resetVisitRequestState,
  sendVisitRequestThunk,
} from '../../store/slices/pgDetailsSlice';

export const PGDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();

  const { pg, loading, requestSubmitting, requestSuccess } = useAppSelector(
    (state) => state.pgDetails
  );

  const [activeImage, setActiveImage] = useState<string>('');
  const [selectedRoomId, setSelectedRoomId] = useState<string>('');
  const [contactModalOpen, setContactModalOpen] = useState<boolean>(false);

  const [form, setForm] = useState({
    name: '',
    phone: '',
    email: '',
    visitDate: '',
    message: '',
  });

  useEffect(() => {
    if (id) dispatch(fetchPGDetailsThunk(id));
    return () => {
      dispatch(clearPGDetails());
      dispatch(resetVisitRequestState());
    };
  }, [id, dispatch]);

  // Sirf khali (vacant) rooms hi public ko dikhao
  const vacantRooms = useMemo(
    () => (pg ? pg.rooms.filter((r) => r.vacantBeds > 0) : []),
    [pg]
  );

  useEffect(() => {
    if (pg && pg.images.length > 0) {
      setActiveImage(pg.images[0]);
    }
    if (vacantRooms.length > 0 && !selectedRoomId) {
      setSelectedRoomId(vacantRooms[0].id);
    }
  }, [pg, vacantRooms, selectedRoomId]);

  const selectedRoom = useMemo(
    () => vacantRooms.find((r) => r.id === selectedRoomId) ?? vacantRooms[0] ?? null,
    [vacantRooms, selectedRoomId]
  );

  const handleOpenContact = () => {
    dispatch(resetVisitRequestState());
    setContactModalOpen(true);
  };

  const handleSendRequest = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!pg) return;

    dispatch(
      sendVisitRequestThunk({
        pgId: pg.id,
        roomId: selectedRoom?.id,
        preferredSharing: selectedRoom?.sharingType || 'Double',
        name: form.name.trim(),
        phone: form.phone.trim(),
        email: form.email.trim(),
        visitDate: form.visitDate,
        message: form.message.trim(),
      })
    );
  };

  const handleCloseModal = () => {
    setContactModalOpen(false);
    if (requestSuccess) {
      setForm({ name: '', phone: '', email: '', visitDate: '', message: '' });
      dispatch(resetVisitRequestState());
    }
  };

  if (loading || !pg) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        <div className="h-8 w-40 bg-slate-200 rounded-lg animate-pulse" />
        <div className="h-80 bg-slate-100 rounded-2xl animate-pulse" />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 h-64 bg-slate-100 rounded-2xl animate-pulse" />
          <div className="h-64 bg-slate-100 rounded-2xl animate-pulse" />
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <SEO
        title={`${pg.name} — ${pg.locality}, ${pg.city}`}
        description={pg.description}
      />

      {/* Back Button */}
      <button
        type="button"
        onClick={() => navigate(-1)}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-indigo-600"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to PGs
      </button>

      {/* Image Gallery */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-3">
        <div className="lg:col-span-3 h-72 sm:h-96 rounded-2xl overflow-hidden bg-slate-100">
          <img
            src={activeImage || pg.images[0]}
            alt={pg.name}
            className="w-full h-full object-cover"
          />
        </div>

        <div className="grid grid-cols-3 lg:grid-cols-1 gap-3">
          {pg.images.map((img, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => setActiveImage(img)}
              className={`h-24 lg:h-[118px] rounded-xl overflow-hidden border-2 transition-all ${activeImage === img
                  ? 'border-indigo-600 ring-2 ring-indigo-100'
                  : 'border-transparent opacity-80 hover:opacity-100'
                }`}
            >
              <img
                src={img}
                alt={`${pg.name} ${idx + 1}`}
                className="w-full h-full object-cover"
              />
            </button>
          ))}
        </div>
      </div>

      {/* Main Content + Sticky Contact Sidebar */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        {/* Left Column: Details */}
        <div className="lg:col-span-2 space-y-8">
          {/* Title & Meta */}
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="info" size="sm">
                {pg.gender}
              </Badge>
              <Badge variant="success" size="sm">
                Verified PG
              </Badge>
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-600 bg-amber-50 px-2.5 py-0.5 rounded-full">
                <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                {pg.rating} ({pg.reviewCount} reviews)
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
              {pg.name}
            </h1>
            <p className="text-sm text-slate-600 flex items-center gap-1.5">
              <MapPin className="w-4 h-4 text-indigo-600 shrink-0" />
              {pg.address}
            </p>
          </div>

          {/* About */}
          <div className="space-y-2">
            <h2 className="text-lg font-bold text-slate-900">About this PG</h2>
            <p className="text-sm text-slate-600 leading-relaxed">{pg.description}</p>
          </div>

          {/* Available (Vacant) Rooms Only */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-900">
                Available Rooms ({vacantRooms.length})
              </h2>
              <span className="text-xs text-slate-500">
                Only rooms with vacant beds are shown
              </span>
            </div>

            {vacantRooms.length === 0 ? (
              <Card padding="md" className="text-sm text-slate-500">
                Currently all beds are occupied. You can still contact the PG Admin
                for upcoming availability.
              </Card>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {vacantRooms.map((room) => {
                  const isSelected = selectedRoom?.id === room.id;
                  return (
                    <Card
                      key={room.id}
                      padding="md"
                      onClick={() => setSelectedRoomId(room.id)}
                      className={`cursor-pointer transition-all space-y-2 ${isSelected
                          ? 'border-indigo-600 ring-2 ring-indigo-100 bg-indigo-50/20'
                          : 'hover:border-slate-300'
                        }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-sm text-slate-900 flex items-center gap-1.5">
                          <BedDouble className="w-4 h-4 text-indigo-600" />
                          {room.sharingType}
                        </span>
                        <Badge variant="success" size="sm" dot>
                          {room.vacantBeds} left
                        </Badge>
                      </div>
                      <p className="text-xl font-bold text-slate-900">
                        ₹{room.monthlyRent.toLocaleString('en-IN')}
                        <span className="text-xs font-normal text-slate-500">
                          /mo
                        </span>
                      </p>
                      <p className="text-xs text-slate-500">
                        Room {room.roomNumber} • Deposit ₹
                        {room.depositAmount.toLocaleString('en-IN')}
                      </p>
                    </Card>
                  );
                })}
              </div>
            )}
          </div>

          {/* Facilities */}
          <div className="space-y-3">
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-indigo-600" />
              Facilities & Amenities
            </h2>
            <div className="flex flex-wrap gap-2">
              {pg.facilities.map((item) => (
                <span
                  key={item}
                  className="px-3 py-1.5 rounded-xl bg-slate-100 text-slate-700 text-xs font-medium"
                >
                  {item}
                </span>
              ))}
            </div>
          </div>

          {/* House Rules */}
          <div className="space-y-3">
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <ScrollText className="w-4 h-4 text-indigo-600" />
              House Rules
            </h2>
            <ul className="space-y-2 text-sm text-slate-600">
              {pg.houseRules.map((rule) => (
                <li key={rule} className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>{rule}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Right Column: Sticky Contact Admin Card */}
        <Card padding="lg" className="lg:sticky lg:top-24 space-y-5">
          <div className="space-y-1 pb-4 border-b border-slate-100">
            <p className="text-xs font-medium text-slate-500">
              {selectedRoom
                ? `Selected: ${selectedRoom.sharingType} Sharing (Room ${selectedRoom.roomNumber})`
                : 'Starting Rent'}
            </p>
            <p className="text-3xl font-extrabold text-slate-900">
              ₹
              {(
                selectedRoom?.monthlyRent ??
                pg.rooms[0]?.monthlyRent ??
                7500
              ).toLocaleString('en-IN')}
              <span className="text-sm font-normal text-slate-500">/month</span>
            </p>
            {selectedRoom && (
              <p className="text-xs text-slate-500">
                Security Deposit: ₹
                {selectedRoom.depositAmount.toLocaleString('en-IN')} (Refundable)
              </p>
            )}
          </div>

          <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 border border-slate-100">
            <div className="w-10 h-10 rounded-full bg-indigo-100 text-indigo-700 font-bold flex items-center justify-center">
              {pg.adminName.charAt(0)}
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-900">{pg.adminName}</p>
              <p className="text-xs text-slate-500 flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                Verified PG Admin
              </p>
            </div>
          </div>

          <Button
            variant="primary"
            size="lg"
            className="w-full inline-flex items-center justify-center gap-2"
            onClick={handleOpenContact}
          >
            <Send className="w-4 h-4" />
            Contact PG Admin / Book Visit
          </Button>

          <p className="text-[11px] text-center text-slate-400">
            Zero brokerage • Your request goes directly to {pg.adminName}
          </p>
        </Card>
      </div>

      {/* Contact PG Admin Modal */}
      <Modal
        isOpen={contactModalOpen}
        onClose={handleCloseModal}
        title={`Contact ${pg.adminName} — ${pg.name}`}
      >
        {requestSuccess ? (
          <div className="text-center py-6 space-y-3">
            <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto" />
            <h3 className="text-lg font-bold text-slate-900">Request Sent!</h3>
            <p className="text-sm text-slate-600">
              Your visit request has been sent directly to{' '}
              <strong>{pg.adminName}</strong>. They will reach out to you shortly on{' '}
              <strong>{form.phone}</strong>.
            </p>
            <Button variant="primary" size="sm" onClick={handleCloseModal}>
              Done
            </Button>
          </div>
        ) : (
          <form onSubmit={handleSendRequest} className="space-y-4">
            {selectedRoom && (
              <div className="flex items-center gap-2 text-xs text-indigo-700 bg-indigo-50 px-3 py-2 rounded-xl">
                <Building2 className="w-4 h-4 shrink-0" />
                <span>
                  Inquiring for:{' '}
                  <strong>
                    {selectedRoom.sharingType} Sharing (Room{' '}
                    {selectedRoom.roomNumber})
                  </strong>{' '}
                  — ₹{selectedRoom.monthlyRent.toLocaleString('en-IN')}/mo
                </span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Input
                label="Your Full Name"
                required
                placeholder="e.g., Vikram Singh"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                disabled={requestSubmitting}
              />
              <Input
                label="Phone Number"
                type="tel"
                required
                placeholder="e.g., 9876543210"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                disabled={requestSubmitting}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Input
                label="Email Address"
                type="email"
                required
                placeholder="you@example.com"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                disabled={requestSubmitting}
              />
              <Input
                label="Preferred Visit Date"
                type="date"
                required
                value={form.visitDate}
                onChange={(e) => setForm({ ...form, visitDate: e.target.value })}
                disabled={requestSubmitting}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                Message for PG Admin
              </label>
              <textarea
                rows={3}
                required
                placeholder="e.g., Looking for a double sharing bed from next week. Can I visit around 5 PM?"
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
                disabled={requestSubmitting}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
              />
            </div>

            <div className="flex justify-end gap-2 pt-1">
              <Button
                type="button"
                variant="outline"
                onClick={handleCloseModal}
                disabled={requestSubmitting}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="primary"
                disabled={requestSubmitting}
              >
                {requestSubmitting ? 'Sending...' : 'Send Request to Admin'}
              </Button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
};