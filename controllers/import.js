const { xero, refreshTokenIfNeeded, setToken } = require("./xeroClient");
const {  Session , Entity } = require('../model/login');
const  { Mapping  }  = require("../model/export");
 
const  { SavedMap  }  = require("../model/import");
const tokenData = require('./token');

TypeArray=[];

//TypesArrayImp = ["ACCREC" , "ACCPAY"]

exports.getMapping =async (req, res) => {
try {
   const token = req.body.sessionKey;
    console.log(token);
    

     if (!token) {
        return res.status(401).end()
      }
     let email;
      const result = tokenData.verifyToken(token);
       console.log(result);
       if (result.expired) {
           return res.json({ error: "Tkn", errMsg: 'Session Expired. Please login.' });
           
         }
         else if(!result.expired && !result.valid){
           return res.json({ error: "Tkn", errMsg: 'Invalid Session' });
           
         }
        
    console.log("token verified");
   
    if(result.decoded){
       email = result.decoded.email
    }


    const mapping = await Mapping.find({typeId:req.params.id}, { _id: 0 }).sort({ attrId: 1 });;
   console.log(mapping);


   res.json(mapping);

}
catch(err){
   console.log(err);
  res.json({error:"ServerError"})
}
}

exports.getSaveMap =async (req, res) => {
try {
   const token = req.body.sessionKey;
    console.log(token);
    

     if (!token) {
        return res.status(401).end()
      }
     let email;
      const result = tokenData.verifyToken(token);
       console.log(result);
      if (result.expired) {
           return res.json({ error: "Tkn", errMsg: 'Session Expired. Please login.' });
           
         }
         else if(!result.expired && !result.valid){
           return res.json({ error: "Tkn", errMsg: 'Invalid Session' });
           
         }
        
    console.log("token verified");
   
    if(result.decoded){
       email = result.decoded.email
    }


    
     const SaveMap = await SavedMap.find(
    { typeId: req.params.id },      // Filter by typeId
    { _id: 0, impId: 1, impName: 1 } // Projection: include only impId and impName, exclude _id
  ).sort({ attrId: 1 });
  console.log(SaveMap);

  const uniqueList = Array.from(
  new Map(SaveMap.map(item => [item.impId + '|' + item.impName, item])).values()
  );

    // const { typeId } = req.params.id
    // const uniqueList = await SavedMap.aggregate([
    //   { $match: { typeId: typeId } },   // filter by typeId
    //   {
    //     $group: {
    //       _id: { impId: "$impId", impName: "$impName" } // group by impId + impName
    //     }
    //   },
    //   {
    //     $project: {
    //       _id: 0,
    //       impId: "$_id.impId",
    //       impName: "$_id.impName"
    //     }
    //   }
    // ]);

    console.log([uniqueList]);





   res.json([uniqueList]);

}
catch(err){
  console.log(err);
  res.json({error:"ServerError"})
}
}

exports.SaveMap =async (req, res) => {
try {
    const sendData =JSON.parse(req.body.inputObjs);
   const token = req.body.sessionKey;
    console.log(token);
    

     if (!token) {
        return res.status(401).end()
      }
     let email;
      const result = tokenData.verifyToken(token);
       console.log(result);
        if (result.expired) {
           return res.json({ error: "Tkn", errMsg: 'Session Expired. Please login.' });
           
         }
         else if(!result.expired && !result.valid){
           return res.json({ error: "Tkn", errMsg: 'Invalid Session' });
           
         }
        
    console.log("token verified");
   
    if(result.decoded){
       email = result.decoded.email
    }




  const saveMap = {
      typeId: sendData[0].importtype,        
      impId: sendData[0].impid,    
      impName: sendData[0].impname  
    };

   
    const mergedDocs = sendData[1].map(item => ({
        
      ...saveMap,
      ...item
    }));
  console.log(sendData[1]);

  const exists = await SavedMap.findOne({
    typeId: saveMap.typeId,
    impName: saveMap.impName
  });

if (exists) {
    await SavedMap.deleteMany({
      typeId: saveMap.typeId,
      impName: saveMap.impName
    });
    
  } 
    
  await SavedMap.insertMany(mergedDocs);
  console.log("Inserted new records:", mergedDocs);  


   res.json(mergedDocs);

}
catch(err){
   console.log(err);
  res.json({error:"ServerError"})
}
}
exports.getSavedData =async (req, res) => {
try {
    const sendData =JSON.parse(req.body.inputObjs);
   const token = req.body.sessionKey;
    console.log(token);
    

     if (!token) {
        return res.status(401).end()
      }
     let email;
      const result = tokenData.verifyToken(token);
       console.log(result);
     if (result.expired) {
           return res.json({ error: "Tkn", errMsg: 'Session Expired. Please login.' });
           
         }
         else if(!result.expired && !result.valid){
           return res.json({ error: "Tkn", errMsg: 'Invalid Session' });
           
         }
        
    console.log("token verified");
   
    if(result.decoded){
       email = result.decoded.email
    }


  console.log(sendData[0]);
    
    const data = await SavedMap.find({
      typeId: sendData[0].importtype,
      impName: sendData[0].impname
    });

  
console.log(data);


   res.json([data]);

}
catch(err){
  console.log(err);
  res.json({error:"ServerError"})
}
}
exports.getReference =async (req, res) => {
try {
    const sendData =JSON.parse(req.body.inputObjs);
   const token = req.body.sessionKey;
    console.log(token);
    

     if (!token) {
        return res.status(401).end()
      }
     let email;
      const result = tokenData.verifyToken(token);
       console.log(result);
       if (result.expired) {
           return res.json({ error: "Tkn", errMsg: 'Session Expired. Please login.' });
           
         }
         else if(!result.expired && !result.valid){
           return res.json({ error: "Tkn", errMsg: 'Invalid Session' });
           
         }
        
    console.log("token verified");
   
    if(result.decoded){
       email = result.decoded.email
    }


         
        let session = await Session.findOne({ userId: email });
        let tokenset = session.tokenSet
    
         
          if (!session) {
            res.json("No session found" );
           return;
         }
        //console.log(tokens);
        await setToken(tokenset);
       
       await Session.updateOne(
          { userId: email },
          { $set: {tokenSet:xero._tokenSet} },
          { upsert: true }
        );
        
        
    const tenantId = xero._tenants[0].tenantId;



    const id = Number(sendData[0].importType);
       if (!id) return res.status(400).json({ error: "Entity ID required" });
       console.log(id);
        const dbEntity = await Entity.findOne({id:id})
       if (!dbEntity) return res.status(400).json({ error: "Entity not found" });
       console.log(dbEntity);
        console.log(tenantId);

        let where = null;
        if (dbEntity.name.toLowerCase() == "accounts") {
          where = 'Status=="ACTIVE"';
        }
        const response =  await xero.accountingApi[dbEntity.method](tenantId, null, where);
     
      const entName = toCamelCase(dbEntity.name);
      console.log(entName);
     
     TypeArray = response.body[entName] || [];


   let ColArray={};

    let ListData ={};

    sendData[0].mappings.forEach(element => {
      
      
        if(element.dataType == 3){
        // console.log(element.colNo);
          ColArray[element.colNo] = element.attrId;
          console.log(TypeArray);
          console.log(element.attrName);
          // if (dbEntity.name.toLowerCase() == "accounts") {
            ListData[String(element.attrId)]  = [...new Set(TypeArray.map(item => item[element.attrName]))];
          // }
          // else{
          //   ListData[String(element.attrId)]  = TypesArrayImp;
          // }
          
        }
    });
  console.log(ListData);
  console.log(ColArray);
   res.json([ColArray,ListData]);

}
catch(err){
  console.log(err);
  res.json({error:"ServerError"})
}
}

exports.import =async (req, res) => {
try {
    const sendData =JSON.parse(req.body.inputObjs);
   const token = req.body.sessionKey;
    console.log(token);
    

     if (!token) {
        return res.status(401).end()
      }
     let email;
      const result = tokenData.verifyToken(token);
       console.log(result);
        if (result.expired) {
           return res.json({ error: "Tkn", errMsg: 'Session Expired. Please login.' });
           
         }
         else if(!result.expired && !result.valid){
           return res.json({ error: "Tkn", errMsg: 'Invalid Session' });
           
         }
        
    console.log("token verified");
   
    if(result.decoded){
       email = result.decoded.email
    }


         
        let session = await Session.findOne({ userId: email });
        let tokenset = session.tokenSet
    
         
          if (!session) {
            res.json("No session found" );
           return;
         }
        //console.log(tokens);
        await setToken(tokenset);
       
       await Session.updateOne(
          { userId: email },
          { $set: {tokenSet:xero._tokenSet} },
          { upsert: true }
        );
        
        
    const tenantId = xero._tenants[0].tenantId;

     const id = Number(sendData[0].importType);
       if (!id) return res.status(400).json({ error: "Entity ID required" });
       //console.log(id);
        const dbEntity = await Entity.findOne({id:id})
       if (!dbEntity) return res.status(400).json({ error: "Entity not found" });
       //console.log(dbEntity);
      let createName = "create" + dbEntity.name.replace(/\s+/g, '');
      
      const entName = toCamelCase(dbEntity.name);
      

    let mappingRows = sendData[0].mappings;
    let importData = sendData[1];
    let importRows=[];

  

      if (id == 2 || id ==4 ||id ==10||id==6) {
          let CONTACT_ATTR_IDS ; // Contact Name attrIds
          let LINEITEM_ATTR_IDS; // LineItems attrIds
          let NUMBER_ATTR_ID;;  
          if(id ==2){
            CONTACT_ATTR_IDS = '121'; // Contact Name attrIds
           LINEITEM_ATTR_IDS = ['129', '200', '201', '202']; // LineItems attrIds
           NUMBER_ATTR_ID = '124';
          }
          else if(id ==4){
            CONTACT_ATTR_IDS = '451'; // Contact Name attrIds
           LINEITEM_ATTR_IDS = ['459', '460', '461', '462']; // LineItems attrIds
           NUMBER_ATTR_ID = '456';
          }
          else if(id ==  10){
            CONTACT_ATTR_IDS = '714'; // Contact Name attrIds
           LINEITEM_ATTR_IDS = ['710', '711', '712', '713']; // LineItems attrIds
           NUMBER_ATTR_ID = '702';
          }
          else{
            CONTACT_ATTR_IDS = '601'; // Contact Name attrIds
           LINEITEM_ATTR_IDS = ['610', '611', '612', '613']; // LineItems attrIds
           NUMBER_ATTR_ID = '602';
          }

                          // Invoice number

          // Step 1: Group invoices by invoice number
          const groupedInvoices = {};

          importData.forEach(r => {
            const Number = r[NUMBER_ATTR_ID];
             const contactName = r[CONTACT_ATTR_IDS]; // Contact Name attrId

            if (!Number || !contactName) return;

            const uniqueKey = `${Number}_${contactName.toLowerCase().trim()}`;
            

            // Create invoice if not already in group
            if (!groupedInvoices[uniqueKey]) {
              groupedInvoices[uniqueKey] = {
                lineItems: [],
                contact: {},
                rowids: []
              };
            }

            const invoiceObj = groupedInvoices[uniqueKey];
            const lineItemObj = {};

            // Loop through mapping rows
            mappingRows.forEach(m => {
              const value = r[m.attrId];

              if (r['602']) {
                   groupedInvoices[uniqueKey].bankAccount = { 
                    code: r['602'] ,
                    name: r['603']
                    };
              }

              if (CONTACT_ATTR_IDS == m.attrId) {
                // Contact fields
                invoiceObj.contact[m.attrName] = value;
              } 
              else if (LINEITEM_ATTR_IDS.includes(m.attrId)) {
                // Line item fields
                lineItemObj[m.attrName] = value;
              } 
              else {
                // Invoice-level fields
                invoiceObj[m.attrName] = value;
              }
            });

            // Add line item if any fields exist
            if (Object.keys(lineItemObj).length > 0) {
              invoiceObj.lineItems.push(lineItemObj);
            }

            invoiceObj.rowids.push(r.rowid);
          });

          importRows= Object.values(groupedInvoices);
        }
        else if(id == 3){
          const INV_ATTR_ID = '324'; // Contact Name attrIds
          const ACC_ATTR_ID = '328';

          importRows = importData.map(r => {
          
           let obj  = {
              invoice: {},
              account: {},
            };   
            mappingRows.forEach(m => {
              if(m.attrId == INV_ATTR_ID ){
                obj.invoice[m.attrName] = r[m.attrId];
              }
              else if (m.attrId == ACC_ATTR_ID) {
               obj.account[m.attrName] = r[m.attrId];
              }
              else{
               obj[m.attrName] = r[m.attrId];
              
              }
             
              
            });
              obj["rowid"] = r["rowid"];


            return obj;
          });
        }
        else if(id == 7){
          const TO_ATTR_ID = '501'; // Contact Name attrIds
          const Fr_ATTR_ID = '505';

          importRows = importData.map(r => {
          
           let obj  = {
              fromBankAccount: {},
              toBankAccount: {},
            };   
            mappingRows.forEach(m => {
              if(m.attrId == TO_ATTR_ID ){
                obj.toBankAccount["code"] = r[m.attrId];
              }
              else if (m.attrId == Fr_ATTR_ID) {
               obj.fromBankAccount["code"] = r[m.attrId];
              }
              else{
               obj[m.attrName] = r[m.attrId];
              
              }
             
              
            });
              obj["rowid"] = r["rowid"];


            return obj;
          });
        }
         else if(id == 13){
       
          const groupedCategories = {};

          importData.forEach(r => {
            const name = r['131'];
            const type = r['133'];
            
            
            if (!name && !type) return;

            const uniqueKey = `${name}_${type}`;
           
            // Create invoice if not already in group
            if (!groupedCategories[uniqueKey]) {
              groupedCategories[uniqueKey] = {
                taxComponents: [],
                rowids: []
              };
            }

            const trackObj = groupedCategories[uniqueKey];
            const taxComponents = {};

            // Loop through mapping rows
            mappingRows.forEach(m => {
              const value = r[m.attrId];

              if (m.attrId == "137")  {
                
                taxComponents['name'] = value;
              } 
              else if (m.attrId == "138"){
                taxComponents['rate'] = value;
              }
              else {
                // Invoice-level fields
                trackObj[m.attrName] = value;
              }
            });
         
            // Add line item if any fields exist
            if (Object.keys(taxComponents).length > 0) {
              trackObj.taxComponents.push(taxComponents);
            }

            trackObj.rowids.push(r.rowid);
          });

          importRows= Object.values(groupedCategories);

          
         }
        else if(id == 9){
          const Acc_ATTR_IDs = ['444','445','446','447','448']; 
          

           // Step 1: Group invoices by invoice number
          const groupedInvoices = {};

          importData.forEach(r => {
            const narration = r['441'];
            const date = r['440'];
            
            
            if (!narration || !date) return;

            const uniqueKey = `${narration}_${date}`;
            

            // Create invoice if not already in group
            if (!groupedInvoices[uniqueKey]) {
              groupedInvoices[uniqueKey] = {
                journalLines: [],
                rowids: []
              };
            }

            const journalObj = groupedInvoices[uniqueKey];
            const lineItemObj = {};

            // Loop through mapping rows
            mappingRows.forEach(m => {
              const value = r[m.attrId];

              if (Acc_ATTR_IDs.includes(m.attrId)) {
                // Line item fields
                lineItemObj[m.attrName] = value;
              } 
              else {
                // Invoice-level fields
                journalObj[m.attrName] = value;
              }
            });

            // Add line item if any fields exist
            if (Object.keys(lineItemObj).length > 0) {
              journalObj.journalLines.push(lineItemObj);
            }

            journalObj.rowids.push(r.rowid);
          });

          importRows= Object.values(groupedInvoices);
        }
        else if(id == 12){
          const US_ATTR_ID = '808'; // Contact Name attrIds
          

          importRows = importData.map(r => {
          
           let obj  = {
              user: {},
            };   
            mappingRows.forEach(m => {
              if(US_ATTR_ID == m.attrId){
                obj.user[m.attrName] = r[m.attrId];
              }
             
              else{
               obj[m.attrName] = r[m.attrId];
              
              }
             
              
            });
              obj["rowid"] = r["rowid"];


            return obj;
          });
        }
        else{

           importRows = importData.map(r => {
          
           let obj = {};    
            mappingRows.forEach(m => {
              obj[m.attrName] = r[m.attrId];
              obj["rowid"] = r["rowid"];
            });



            return obj;
          });
        }
   // console.log(mappingRows);
    
 
  // let importRows = importData.map(r => {
  
  //  let invoiceObj = {};      // invoice-level fields
  //  let lineItemObj = {};    
  //   mappingRows.forEach(m => {
  //     // // take value from row using attrId
  //     // //let keyValue = m.attrName.charAt(0).toUpperCase() + m.attrName.slice(1)
  //     // obj[m.attrName] = r[m.attrId];
  //     // obj["rowid"] = r["rowid"];


  //      const value = r[m.attrId];
    
  //   if (CONTACT_ATTR_IDS.includes(m.attrId)) {
  //     // Contact field
  //     if (!invoiceObj.contact) invoiceObj.contact = {};
  //     invoiceObj.contact[m.attrName] = value;
  //   } else if (LINEITEM_ATTR_IDS.includes(m.attrId)) {
  //     // Line item field
  //     lineItemObj[m.attrName] = value;
  //   } else {
  //     // Normal invoice-level field
  //     invoiceObj[m.attrName] = value;
  //   }

  //   // Always keep rowid
  //   invoiceObj.rowid = r.rowid;
  //   });

  //    if (Object.keys(lineItemObj).length > 0) {
  //     invoiceObj.lineItems = [lineItemObj]; 
  //   }

  //   return invoiceObj;
  // });


  // Define attribute IDs
 // Description, Quantity, UnitAmount, AccountCode

//console.log(importRows);

 
 importRows.forEach(row => {
  
  delete row.reportTaxType; 
});

const results = [];
let importedCount = 0;

// importRows = [{
//       "narration": "Monthly rent adjustment",
//       "date": "2025-10-24",
//       "lineAmountTypes": "NoTax",
//       "status": "POSTED",
//       "journalLines": [
//         {
//           "accountCode": "400",
//           "lineAmount": 2000,
//           "description": "Office Rent"
//         },
//         {
//           "accountCode": "404",
//           "lineAmount": -2000,
//           "description": "Bank Payment"
//         }
//       ]
//     }];


// importRows=[{

//   "date": "2025-10-25",
 
 
//    "paymentType": "RECEIVE",
 
//   "invoice": {
//     "invoiceNumber": "INV-0027"
//   },
  
//   "amount": 1,
//   "account":{
//     "code":"090",
//   },
// }]
// importRows=[{
//   "fromBankAccount": {
//     "code": "090"
//   },
//   "toBankAccount": {
//     "code": "091"
//   },
//   "amount": 500.00,
//   "date": "2025-10-24",
//   "reference": "Internal transfer - Office funds"
// }
// ]


console.log(importRows);

if(id == 7){
 createName = toSingular(createName)
  
}
  for (const row of importRows) {
    try {
      console.log(row);

      
// Transform to Xero API format
// const invoiceForXero = {
//   type: row.type, // Xero expects "Type"
//   status: row.status,
//   contact: { name: row.name },
//   date: row.date,
//   dueDate: row.dueDate,
//   invoiceNumber: row.invoiceNumber,
//   reference: row.reference,
//   lineAmountTypes: row.lineAmountTypes,
//   lineItems: [
//     {
//       description: row.lineDescription,
//       quantity: Number(row.quantity),
//       unitAmount: Number(row.unitAmount),
//       accountCode: row.accountCode
//     }
//   ]
// };

      
      let response =[];
      if (id == 1) {
          response = await xero.accountingApi.createAccount(tenantId, row);

           results.push({
        ...response.body[dbEntity.name.toLowerCase()][0], 
        status: 1,
        statusMsg: [{ "Message": "Imported" }],
        rowid:row.rowid
      });
      importedCount++;
      }
      else{
        console.log(createName);
        
       response = await xero.accountingApi[createName](tenantId, { [entName]: [row] });
      
        //response = await xero.accountingApi[createName](tenantId, row);
      //response = await xero.accountingApi.createBankTransfer(tenantId, { [entName]: [row] });

        
        console.log(response.body[entName]);
        const contactsArray = response.body[entName];
         let impData = contactsArray.map(contact => ({ ...contact }));
      // console.log(impData[0].lineItems);

       if(row.rowids){
        row.rowids.forEach(id => {
          results.push({
          ...impData[0], 
          status: 1,
          statusMsg: [{ "Message": "Imported" }],
          rowid:id
        });
        importedCount++;
        });
       }
       else{
        results.push({
              ...impData[0], 
              status: 1,
              statusMsg: [{ "Message": "Imported" }],
              rowid:row.rowid
            });
            importedCount++;
       }

        
      }
     

      
    } catch (error) {
      console.log(error);
      console.log(JSON.parse(error).response);
      console.log(JSON.parse(error).response.body.Elements[0].ValidationErrors);
    
    let errors = JSON.parse(error).response.body.Elements[0].ValidationErrors;

    if(row.rowids){
        row.rowids.forEach(id => {
          results.push({
           ...row, 
          status: -1,
          statusMsg: errors,
          rowid:id
        });
        
        });
       }
       else{
        results.push({
               ...row, 
              status: -1,
              statusMsg: errors,
              rowid:row.rowid
            });
       }

      
    
      
    }
  }




const resultData ={
  imported : importedCount,
  totRec : importData.length
}


let ColArray={};

    let ListData ={};

    mappingRows.forEach(element => {
        if(element.dataType == 3){
         //console.log(element.colNo);
          ColArray[element.colNo] = element.attrId;
          ListData[String(element.attrId)]  = [...new Set(TypeArray.map(item => item[element.attrName]))];
        }
    });

//console.log(resultData,results,ColArray,ListData);

res.json([resultData,results,[ColArray,ListData]])

}
catch(err){
  console.log(err);
  res.json({error:"Import error please start import again"})
}
}
function toSingular(word) {
  if (!word) return word;

  // Handle common plural endings
  if (word.endsWith('ies')) return word.slice(0, -3) + 'y';     // Cities → City
  if (word.endsWith('ves')) return word.slice(0, -3) + 'f';     // Leaves → Leaf
 if (/(ches|shes|xes|sses|zes)$/i.test(word)) return word.slice(0, -2);
               
  if (word.endsWith('s')) return word.slice(0, -1);             // Regions → Region

  return word; // return unchanged if no rule matches
}
function toCamelCase(str) {
  return str
    .replace(/(?:^\w|[A-Z]|\b\w)/g, (word, index) =>
      index === 0 ? word.toLowerCase() : word.toUpperCase()
    )
    .replace(/\s+/g, '');
}


