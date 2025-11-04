//const { XeroClient } = require("xero-node");
const { xero, setToken } = require("./xeroClient");
const axios = require("axios");
const { User, Session,Entity } = require('../model/login');
const tokenData = require('./token');

var tenantId="";
// const CLIENT_ID = "4D6C47868C49475AA71A1266AAC2FBDF";
// const CLIENT_SECRET = "haUEnsDJERLgfa-CODeUaFJyrX_asVWC-Vgcwybjpn_wlqQ7";
// const REDIRECT_URI = "http://localhost:4200/login";

// const xero = new XeroClient({
//   clientId: CLIENT_ID,
//   clientSecret: CLIENT_SECRET,
//   redirectUris: [REDIRECT_URI],
//   scopes: [
//     "openid",
//     "profile",
//     "email",
//     "accounting.transactions",
//     "accounting.contacts",
//     "offline_access",
//      "accounting.settings", 
//   ],
// });

exports.auth =async (req, res) => {
try {
  //console.log(xero);
    const consentUrl = await xero.buildConsentUrl();
    console.log(consentUrl);
    res.send({url:consentUrl})
    //res.redirect(consentUrl);

  } catch (err) {
    res.status(500).send("Error building consent URL");
  }
 
};


 exports.callback = async (req, res) => {
  const sendData =JSON.parse(req.body.inputObjs)[0];
  const  code  = sendData.Code;
   console.log(code);
 
 try {
     if (!code) {
      return res.status(400).send("Missing authorization code");
    }

    const tokenSet = await xero.apiCallback(`/callback?code=${code}`);
    console.log(tokenSet);
    
    
    await setToken(tokenSet);
    await xero.updateTenants();

    tenantId= xero._tenants[0].tenantId;
    console.log(tenantId);

    const userInfo = await axios.get("https://identity.xero.com/connect/userinfo", {
      headers: {
        Authorization: `Bearer ${tokenSet.access_token}`
      }
    });
    let UserData = userInfo.data;
    console.log("User Info:", UserData);
    let email = UserData.email;
    let name = userInfo.data.given_name

    let user = await User.findOne({ email });
    if (!user) {
      user = new User({ name, email });
      await user.save();
    }
    else {
    user.name = name;
    await user.save();
    }

    const orgResponse = await xero.accountingApi.getOrganisations(tenantId);
    const organisation = orgResponse.body.organisations[0];
    console.log("Connected Organisation:", organisation);

//  const userInfo = await xero.identity.getUserInfo();
//  console.log("User Info:", userInfo.data);
    const token = tokenData.createToken(email);
    
    let session = await Session.findOne({ userId: email });

    const newSessionId = token;
   
    if (session) {
      session.tokenSet = tokenSet,
      session.sessionId = newSessionId;
      session.createdAt = new Date();
      session.expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
      await session.save();
    } else {
    
      session = await new Session({
        tokenSet : tokenSet,
        sessionId: newSessionId,
        userId: email,
        createdAt: new Date(),
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
      }).save();
    }

    const resultobj={
        tenantId: tenantId,
        sessionKey: newSessionId,
        userId : userInfo.data.email,
        userName: userInfo.data.given_name,
        compName: organisation.name
    }
    console.log(resultobj);
    res.json(resultobj);
 } catch (err) {
  console.log(err);
    res.status(500).send("Error building consent URL");
  }

 };

 exports.logoutUser = async (req, res) => {
  console.log(req.body.sessionKey);
  
  const  sessionId  = req.body.sessionKey;
  if (!sessionId) {
    return res.status(400).json({ error: 'Session ID is required' });
  }

  try {
    const result = await Session.findOneAndDelete({ sessionId });

    if (result) {
      res.json({ message: 'Logout successful' });
    } else {
      res.status(404).json({ error: 'Session not found' });
    }
  } catch (error) {
    console.error('Logout error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};


exports.getEntityList = async (req, res) => {

  try {
    const token = req.body.sessionKey;

     if (!token) {
		return res.status(401).end()
	  }

    const result = tokenData.verifyToken(token);
    console.log(result);
    if (result.expired) {
           return res.json({ error: "Tkn", errMsg: 'Session Expired. Please login.' });
           
         }
         else if(!result.expired && !result.valid){
           return res.json({ error: "Tkn", errMsg: 'Invalid Session' });
           
         }
        
     
   //console.log(Object.getOwnPropertyNames(Object.getPrototypeOf(xero.accountingApi)).filter(m => m.startsWith("delete")));
//console.log(Object.getOwnPropertyNames(Object.getPrototypeOf(xero.accountingApi)).filter(m => m.startsWith("update")));
     let entityList = await Entity.find().select("id name type -_id") .sort({ id: 1 }); // only return id + name

    if (entityList.length > 0) {
      console.log("fromDB");
      return res.json(entityList);
    }
    
    const importantEntities = [
      { id: 1, method: "getAccounts", name: "Accounts", type:0 },
      { id: 2, method: "getInvoices", name: "Invoices", type:1  },
      { id: 3, method: "getPayments", name: "Payments", type:1  },
      { id: 4, method: "getCreditNotes", name: "Credit Notes", type:1 },
      { id: 5, method: "getContacts", name: "Contacts", type:0  },
      { id: 6, method: "getBankTransactions", name: "Bank Transactions", type:1  },
      { id: 7, method: "getBankTransfers", name: "Bank Transfers", type:1  },
      { id: 8, method: "getItems", name: "Items", type:0  },
      { id: 9, method: "getManualJournals", name: "Manual Journals", type:1  },
      { id: 10, method: "getPurchaseOrders", name: "Purchase Orders", type:1  },
      { id: 11, method: "getEmployees", name: "Employees", type:0  },
      { id: 12, method: "getExpenseClaims", name: "Expense Claims" , type:1 },
      // { id: 13, method: "getTrackingCategories", name: "Tracking Categories", type:0  }
      { id: 13, method: "getTaxRates", name: "Tax Rates", type:0  }
    ];

    
    const availableMethods = Object.getOwnPropertyNames(
      Object.getPrototypeOf(xero.accountingApi)
    );
  
    // const getMethods = availableMethods.filter(m => m.startsWith("delete"));

    // console.log(getMethods);

   const filteredEntities = importantEntities.filter((entity) =>
      availableMethods.includes(entity.method)
    );

    // 4. Save to DB
    await Entity.insertMany(filteredEntities);

 
    entities = filteredEntities.map((e) => ({ id: e.id, name: e.name ,type:e.type}));

   
    res.json(entities);
  } catch (error) {
    console.error("Error getting Xero entities:", error);
    res.json(err);
  }
};
