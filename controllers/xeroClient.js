const { XeroClient } = require("xero-node");


const CLIENT_ID = "4D6C47868C49475AA71A1266AAC2FBDF";
const CLIENT_SECRET = "haUEnsDJERLgfa-CODeUaFJyrX_asVWC-Vgcwybjpn_wlqQ7";
const REDIRECT_URI = "https://xeroternarytech.netlify.app/login";



const xero = new XeroClient({
  clientId: CLIENT_ID,
  clientSecret: CLIENT_SECRET,
  redirectUris: [REDIRECT_URI],
  scopes: [
    "openid",
    "profile",
    "email",
    "accounting.transactions",
    "accounting.journals.read",
    "accounting.contacts",
    "accounting.settings",
    "offline_access",
  ]
});




async function setToken(token) {

 const tokenFromDb = token;

 try{
  if (!tokenFromDb.refresh_token) {
    throw new Error('No refresh_token found in DB');
  }
  await xero.initialize();

    // ✅ 2. Make sure tokenFromDb is complete
    const fixedToken = {
      access_token: tokenFromDb.access_token || "",
      refresh_token: tokenFromDb.refresh_token,
      id_token: tokenFromDb.id_token || "",
      expires_at: tokenFromDb.expires_at || Math.floor(Date.now() / 1000),
      token_type: tokenFromDb.token_type || "Bearer",
      scope:
        tokenFromDb.scope ||
        "openid profile email accounting.transactions offline_access",
    };

    // ✅ 3. Set token set
    await xero.setTokenSet(fixedToken);
 
  if (xero._tokenSet.refresh_token && xero._tokenSet.expired()) {
    console.log("expired");
     
    
    const newTokenSet = await xero.refreshToken();
    await xero.setTokenSet(newTokenSet);
    console.log(xero._tokenSet);
    
    }
  
  
  await xero.updateTenants();
  
 
 }
 catch(err){
  console.log("Err"+err);
  return "xero token has expired"
  
 }
 
 
}
function isXeroTokenExpired(tokenSet) {
  const now = Math.floor(Date.now() / 1000); // current time in seconds
  return now >= tokenSet.expires_at;
}


async function refreshTokenIfNeeded() {
  if (!tokenSet) return;
  if (tokenSet.expired && tokenSet.expired()) {
    tokenSet = await xero.refreshToken();
    await xero.setTokenSet(tokenSet);
    await xero.updateTenants();
  }
}

module.exports = { xero, setToken, refreshTokenIfNeeded };
