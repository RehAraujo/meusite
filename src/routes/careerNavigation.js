const careerRoute = /^\/carreira(?:\/[^/]+)?\/?$/;

export function keepsCareerContext(previous, next, navigationType) {
  return (
    Boolean(previous) &&
    !next.hash &&
    careerRoute.test(previous.pathname) &&
    careerRoute.test(next.pathname) &&
    (next.state?.careerPerspective === true ||
      (navigationType === 'POP' && previous.state?.careerPerspective === true))
  );
}
