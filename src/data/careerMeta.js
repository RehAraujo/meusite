export const careerPath = (id) => (id ? `/carreira/${id}/` : '/carreira/');

export const careerMeta = (career, profile) => ({
  title: `${profile?.title ?? 'Carreira'} | ${career.name}`,
  description: profile?.summary ?? career.summary,
  path: careerPath(profile?.id),
});
