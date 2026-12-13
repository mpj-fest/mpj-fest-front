import api from "@/lib/axios";

export const setupVoting = async (eventId, payload) => {
  const { data } = await api.post(`/events/${eventId}/voting`, payload);

  return data;
};

export const publishVoting = async (eventId, isPublished) => {
  const { data } = await api.patch(`/events/${eventId}/voting/publish`, {
    is_published: isPublished,
  });
  return data;
};

export const resetVotes = async (eventId, payload = {}) => {
  const { data } = await api.post(`/events/${eventId}/voting/reset`, payload);

  return data;
};

export const getVoting = async (eventId) => {
  const { data } = await api.get(`/events/${eventId}/voting`);

  return data;
};

export const getVoteVoters = async (eventId) => {
  const { data } = await api.get(`/admin-event/events/${eventId}/voters`);

  return data;
};

export const getLeaderboard = async (eventId, sort = "votes") => {
  const { data } = await api.get(`/admin-event/events/${eventId}/leaderboard`, {
    params: {
      sort,
    },
  });

  return data;
};

/**
 * Detail voting untuk pengecekan admin: ringkasan gratis/berbayar, rekap
 * karya, rekap pemilih beserta karyanya, aktivitas terbaru, dan indikasi.
 */
export const getVotingDetail = async (eventId) => {
  const { data } = await api.get(`/admin-event/events/${eventId}/voting-detail`);

  return data;
};
