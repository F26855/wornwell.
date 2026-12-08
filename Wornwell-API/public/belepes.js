const cel = new URLSearchParams(location.search).has('kosar') ? '/kosar.html' : '/';
urlap('regisztracio', async data => {
  const valasz = await api('auth/register','POST',data);
  elem('regisztracio').reset();
  elem('belepes').elements.email.value = data.email;
  elem('belepes').elements.jelszo.focus();
  uzenet(valasz.message);
});
urlap('belepes', async data => {
  fiok = await api('auth/login','POST',data);
  elem('belepes').reset();
  location.href = cel;
});
oldal(() => { if (fiok) location.replace(cel); });
