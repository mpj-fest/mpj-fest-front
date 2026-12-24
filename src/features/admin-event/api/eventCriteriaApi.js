import api from "@/lib/axios";

export const getEventCriteria = async (
  eventId
) => {

  const res = await api.get(
    `/events/${eventId}/criteria`
  );

  return res.data;

};

export const saveEventCriteria =
async (

eventId,

payload

)=>{

const res = await api.post(

`/events/${eventId}/criteria`,

payload

);

return res.data;

};

// ── Fase D: penilaian juri (daftar nilai terkunci & buka kunci) ─────
export const getLockedAssessments =
async (eventId) => {
  const res = await api.get(
    `/admin/events/${eventId}/locked-assessments`
  );
  return res.data;
};

export const unlockAssessment =
async (assessmentId) => {
  const res = await api.post(
    `/admin/assessments/${assessmentId}/unlock`
  );
  return res.data;
};
// ── Diagnostik integritas nilai juri ─────────────────────────────────
export const getAssessmentIntegrity =
async (eventId) => {
  const res = await api.get(
    `/admin/events/${eventId}/assessment-integrity`
  );
  return res.data;
};

export const repairAssessmentIntegrity =
async (eventId) => {
  const res = await api.post(
    `/admin/events/${eventId}/assessment-integrity/repair`
  );
  return res.data;
};
