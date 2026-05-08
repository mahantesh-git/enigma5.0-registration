import React, { useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { User, Mail, Phone, Users, CheckCircle2, AlertCircle, ArrowLeft } from 'lucide-react';
import { registerTeam, RegistrationData } from '../services/api';
import ParallelogramButton from '../components/ParallelogramButton';
import Supertitle from '../components/Supertitle';

const eventConfig: Record<string, { id: number; name: string }> = {
  'surprise': { id: 1, name: 'THE SURPRISE CHALLENGE' },
  'space-escape': { id: 2, name: 'MISSION OVERRIDE: SPACE ESCAPE' },
  'tech-detective': { id: 3, name: 'TECH DETECTIVE: CASE ZERO' },
  'campus-monopoly': { id: 4, name: 'Campus Monopoly' },
  'tech-courtroom': { id: 5, name: 'Tech Courtroom' },
  'end-2-start': { id: 6, name: 'End 2 Start' }
};

export default function Register() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const eventSlugFromUrl = searchParams.get('event') || 'surprise';
  const selectedEventSlug = eventConfig[eventSlugFromUrl] ? eventSlugFromUrl : 'surprise';
  const selectedEvent = eventConfig[selectedEventSlug];

  const [formData, setFormData] = useState<RegistrationData>({
    event_id: selectedEvent.id,
    team_name: '',
    college_name: '',
    students: [
      { name: '', email: '', phone: '' },
      { name: '', email: '', phone: '' },
    ],
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleStudentChange = (index: number, field: string, value: string) => {
    const newStudents = [...formData.students];
    newStudents[index] = { ...newStudents[index], [field]: value };
    setFormData({ ...formData, students: newStudents });
  };

  const validate = () => {
    if (!formData.team_name.trim()) return 'Team name is required';
    if (!formData.college_name.trim()) return 'College name is required';
    
    for (const student of formData.students) {
      if (!student.name.trim() || !student.email.trim() || !student.phone.trim()) {
        return 'All student fields are required';
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(student.email)) {
        return `Invalid email for ${student.name || 'student'}`;
      }
    }

    if (formData.students[0].email === formData.students[1].email) {
      return 'Student emails must be different';
    }

    return null;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }

    setLoading(true);
    try {
      await registerTeam(formData);
      navigate('/success', { state: { eventName: selectedEvent.name, teamName: formData.team_name } });
    } catch (err: any) {
      setError(err.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="pt-24 sm:pt-32 md:pt-40 pb-24 bg-brand-base">
      <div className="w-full max-w-7xl px-4 sm:px-8 mx-auto">
        <motion.button
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          onClick={() => navigate(-1)}
          className="flex items-center gap-3 text-brand-muted hover:text-brand-cream transition-colors mb-8 md:mb-12 group"
        >
          <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
          <span className="font-bold uppercase tracking-[0.2em] text-[10px]">Go Back</span>
        </motion.button>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-brand-brown border border-brand-brown-mid p-6 sm:p-12 relative overflow-hidden"
        >
          {/* Background Glow */}
          <div className="absolute -top-24 -right-24 w-64 h-64 bg-brand-accent/5 blur-[80px] -z-10" />

          <div className="mb-12 md:mb-16">
            <Supertitle label="Registration Portal" className="mb-4 md:mb-8" />
            <h1 className="is-h1 mb-4 md:mb-6">Event <span className="text-brand-accent">Registration</span></h1>
            <p className="text-brand-muted text-base md:text-lg max-w-2xl leading-relaxed">
              Complete the form below to register your team of 2 for <span className="text-brand-cream font-bold">{selectedEvent.name}</span>.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-12 md:space-y-16">
            {/* Event & Team Info */}
            <div className="space-y-8 md:space-y-10">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-10">
                <div className="space-y-3">
                  <label className="text-[10px] font-bold text-brand-muted uppercase tracking-[0.3em]">Event Selection</label>
                  <div className="w-full bg-brand-base border border-brand-brown-mid px-4 md:px-6 py-4 md:py-5 text-brand-cream font-bold uppercase tracking-widest text-xs md:text-sm">
                    {selectedEvent.name}
                  </div>
                </div>
                <div className="space-y-3">
                  <label className="text-[10px] font-bold text-brand-muted uppercase tracking-[0.3em]">Team Designation</label>
                  <div className="relative">
                    <Users className="absolute left-4 md:left-6 top-1/2 -translate-y-1/2 w-4 h-4 md:w-5 md:h-5 text-brand-accent" />
                    <input
                      type="text"
                      placeholder="Enter team name"
                      value={formData.team_name}
                      onChange={(e) => setFormData({ ...formData, team_name: e.target.value })}
                      className="w-full bg-brand-base border border-brand-brown-mid pl-12 md:pl-16 pr-4 md:pr-6 py-4 md:py-5 text-brand-cream focus:border-brand-accent outline-none transition-all placeholder:text-brand-muted/30 font-bold uppercase tracking-widest text-xs md:text-sm"
                    />
                  </div>
                </div>
                <div className="space-y-3 md:col-span-2">
                  <label className="text-[10px] font-bold text-brand-muted uppercase tracking-[0.3em]">Academic Institution</label>
                  <div className="relative">
                    <CheckCircle2 className="absolute left-4 md:left-6 top-1/2 -translate-y-1/2 w-4 h-4 md:w-5 md:h-5 text-brand-accent" />
                    <input
                      type="text"
                      placeholder="Enter college name"
                      value={formData.college_name}
                      onChange={(e) => setFormData({ ...formData, college_name: e.target.value })}
                      className="w-full bg-brand-base border border-brand-brown-mid pl-12 md:pl-16 pr-4 md:pr-6 py-4 md:py-5 text-brand-cream focus:border-brand-accent outline-none transition-all placeholder:text-brand-muted/30 font-bold uppercase tracking-widest text-xs md:text-sm"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Students */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 md:gap-16">
              {formData.students.map((student, index) => (
                <div key={index} className="space-y-8 md:space-y-10 p-5 sm:p-8 md:p-10 bg-brand-base border border-brand-brown-mid relative group">
                  <div className="absolute top-0 right-0 w-16 h-16 md:w-20 md:h-20 pointer-events-none">
                    <svg className="w-full h-full fill-brand-accent opacity-5 group-hover:opacity-10 transition-opacity" viewBox="0 0 100 100" preserveAspectRatio="none">
                      <path d="M100 0L0 0L100 100V0Z" />
                    </svg>
                  </div>
                  
                  <h3 className="is-h3 flex items-center gap-3 md:gap-4">
                    <span className="text-brand-accent">0{index + 1}</span>
                    Student Profile
                  </h3>
                  
                  <div className="space-y-6 md:space-y-8">
                    <div className="space-y-3">
                      <label className="text-[10px] font-bold text-brand-muted uppercase tracking-[0.3em]">Full Name</label>
                      <div className="relative">
                        <User className="absolute left-4 md:left-6 top-1/2 -translate-y-1/2 w-4 h-4 md:w-5 md:h-5 text-brand-accent" />
                        <input
                          type="text"
                          placeholder="Enter full name"
                          value={student.name}
                          onChange={(e) => handleStudentChange(index, 'name', e.target.value)}
                          className="w-full bg-brand-brown border border-brand-brown-mid pl-12 md:pl-16 pr-4 md:pr-6 py-4 md:py-5 text-brand-cream focus:border-brand-accent outline-none transition-all placeholder:text-brand-muted/30 font-bold uppercase tracking-widest text-xs md:text-sm"
                        />
                      </div>
                    </div>
                    <div className="space-y-3">
                      <label className="text-[10px] font-bold text-brand-muted uppercase tracking-[0.3em]">Email Address</label>
                      <div className="relative">
                        <Mail className="absolute left-4 md:left-6 top-1/2 -translate-y-1/2 w-4 h-4 md:w-5 md:h-5 text-brand-accent" />
                        <input
                          type="email"
                          placeholder="Enter email address"
                          value={student.email}
                          onChange={(e) => handleStudentChange(index, 'email', e.target.value)}
                          className="w-full bg-brand-brown border border-brand-brown-mid pl-12 md:pl-16 pr-4 md:pr-6 py-4 md:py-5 text-brand-cream focus:border-brand-accent outline-none transition-all placeholder:text-brand-muted/30 font-bold uppercase tracking-widest text-xs md:text-sm"
                        />
                      </div>
                    </div>
                    <div className="space-y-3">
                      <label className="text-[10px] font-bold text-brand-muted uppercase tracking-[0.3em]">Contact Number</label>
                      <div className="relative">
                        <Phone className="absolute left-4 md:left-6 top-1/2 -translate-y-1/2 w-4 h-4 md:w-5 md:h-5 text-brand-accent" />
                        <input
                          type="tel"
                          placeholder="+1 (555) 000-0000"
                          value={student.phone}
                          onChange={(e) => handleStudentChange(index, 'phone', e.target.value)}
                          className="w-full bg-brand-brown border border-brand-brown-mid pl-12 md:pl-16 pr-4 md:pr-6 py-4 md:py-5 text-brand-cream focus:border-brand-accent outline-none transition-all placeholder:text-brand-muted/30 font-bold uppercase tracking-widest text-xs md:text-sm"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {error && (
              <motion.div
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                className="p-6 bg-brand-accent/10 border border-brand-accent/20 text-brand-accent text-xs font-bold uppercase tracking-widest flex items-center gap-4"
              >
                <AlertCircle className="w-5 h-5 shrink-0" />
                {error}
              </motion.div>
            )}

            <div className="pt-8 border-t border-brand-brown-mid">
              <ParallelogramButton 
                type="submit" 
                loading={loading}
                className="w-full h-[60px]"
              >
                Confirm Registration
              </ParallelogramButton>
              <p className="mt-8 text-center text-[10px] font-bold uppercase tracking-[0.3em] text-brand-muted">
                By submitting, you agree to the event terms and conditions.
              </p>
            </div>
          </form>
        </motion.div>
      </div>
    </div>
  );
}
