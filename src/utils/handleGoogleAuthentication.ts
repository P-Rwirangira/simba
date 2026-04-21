const handleGoogleAuthentication = (e: any) => {
  e.preventDefault();
  window.location.assign('https://simbasupermarket.rw/api/auth/google');
};

export default handleGoogleAuthentication;
