const { xero, setToken } = require("./xeroClient");
const {  Session , Entity } = require('../model/login');
const  { Mapping }  = require("../model/export"); 
const tokenData = require('./token');


let filterData =[];

exports.getList =async (req, res) => {
try {
   
    const token = req.body.sessionKey;
    //console.log(token);
    

     if (!token) {
        return res.status(401).end()
      }
     let email;
      const result = tokenData.verifyToken(token);
       //console.log(result);
       if (result.expired) {
           return res.json({ error: "Tkn", errMsg: 'Session Expired. Please login.' });
           
         }
         else if(!result.expired && !result.valid){
           return res.json({ error: "Tkn", errMsg: 'Invalid Session' });
           
         }
        
    
   
    if(result.decoded){
       email = result.decoded.email
    }
    

     
    let session = await Session.findOne({ userId: email });
    let tokenset = session.tokenSet

     
      if (!session || !session.tokenSet) {
       return res.status(401).json({ success: false, message: "No session found" });
     }
    //console.log(tokens);
    await setToken(tokenset);
   // await refreshTokenIfNeeded(); 

   //console.log(xero._tokenSet);
   await Session.updateOne(
      { userId: email },
      { $set: {tokenSet:xero._tokenSet} },
      { upsert: true }
    );
    
    
    const tenantId = xero._tenants[0].tenantId;

      let resData=[];

   if (filterData.length>0){
    
    resData = filterData
   }
   else{

    const id = Number(req.params.id);
    if (!id) return res.json({ error: "Ent", errMsg: 'Entity ID required' });
    
    //console.log(id);
     const dbEntity = await Entity.findOne({id:id})
    if (!dbEntity)return res.json({ error: "Ent", errMsg: 'Entity not found' });
   // console.log(dbEntity);
   let typeName = toSingular(dbEntity.method);
        //console.log(typeName);


    const response =  await xero.accountingApi[dbEntity.method](tenantId, null);
         
    // const response = await xero.accountingApi[dbEntity.method](tenantId, null,  'Status=="ACTIVE"');
    
   const entName = toCamelCase(dbEntity.name);
   //console.log(entName);
    
   let accountsArray =[];
   if (id == 1) {
       accountsArray = response.body[entName];
      //console.log(accountsArray);
     }
     else if (id == 2 || id == 4 || id ==6) {
         

         
          let dataLines = (response.body[entName]).map(item => ({ ...item }));
          let idName = toSingular(entName);
          
          
          
          //dataLines = dataLines.slice(0, 10);
          const allLineItems = [];
          console.log(dataLines.length);
           for (const element of dataLines) {
             serachId = element[idName+"ID"];
             
             
              const response1 = await xero.accountingApi[typeName](tenantId, serachId);
              
              if(dataLines.length > 60){
                 await new Promise(resolve => setTimeout(resolve, 1200)); 
              }
              

             // console.log(response1.body.invoices[0].lineItems);
             // console.log(response1.body[entName]);
              const lineItems = response1.body[entName][0].lineItems;
              //  console.log(lineItems);
                
               lineItems.forEach(item => {
                  // Keep all original fields, but also ensure these are explicitly present
                  allLineItems.push({
                    ...element,  // spread all existing fields
                    description: item.description,
                    quantity: item.quantity,
                    unitAmount: item.unitAmount,
                    accountCode: item.accountCode,
                    name:element.contact?.name,
                    bankAccountCode:item.bankAccount?.code,
                    accountName:item.bankAccount?.name,
                   

                  });
                });

            
           }
          // console.log(allLineItems[0]);
           accountsArray = allLineItems
      }
      else if(id == 3){
         
          let payemnts = (response.body[entName]).map(item => ({
              ...item, 
              invoiceNumber: item.invoice?.invoiceNumber 
          }));
         accountsArray =payemnts


      } 
         else if( id == 10){
         let importOrder = [];
          let orders = (response.body[entName]).map(item => ({...item}));

          orders.forEach(element => {
            element.lineItems.forEach(item => {
             importOrder.push({
               ...element,
               name: element.contact?.name ,
               contactID : element.contact?.contactID,
                description: item.description,
                quantity: item.quantity,
                unitAmount: item.unitAmount,
                accountCode: item.accountCode,
             })
          });
          });
          
         accountsArray = importOrder;

         console.log(importOrder[0]);
         


      } 
       else if(id ==7){
         
          let credits = (response.body[entName]).map(item => ({
              ...item, 
              toAccountCode: item.toBankAccount?.code,
              fromAccountCode: item.fromBankAccount?.code,
              toAccountName: item.toBankAccount?.name,
              fromAccountName: item.fromBankAccount?.name,
          }));
         accountsArray = credits


      }
    
      else if(id == 9){
        // let journalArr=[];
          let journals = (response.body[entName]).map(item => ({ ...item }));
         
          
         const allLineItems = [];
           for (const jrl of journals) {
              const response = await xero.accountingApi.getManualJournal(tenantId, jrl.manualJournalID);
            
              const lineItems = response.body.manualJournals[0].journalLines;
              console.log(lineItems);
               lineItems.forEach(item => {
                  // Keep all original fields, but also ensure these are explicitly present
                  allLineItems.push({
                    ...jrl,  // spread all existing fields
                    accountCode: item.accountCode,
                    lineAmount: item.lineAmount,
                    description: item.description,
                    accountType: item.accountType,

                  });
                });

            
           }
           console.log(allLineItems[0]);
           TypeArray = allLineItems


      }
       else if(id == 12){
         
          let expense = (response.body[entName]).map(item => ({
              ...item, 
              emailAddress: item.user?.emailAddress ,
              firstName: item.user?.firstName ,
              lastName: item.user?.lastName ,
              userID:item.user.userID,
          }));
         accountsArray = expense


      } 
       else if(id == 13){

        let taxesAr = [];
          let taxes = (response.body[entName]).map(item => ({...item}));

          taxes.forEach(element => {
            element.taxComponents.forEach(item => {
             taxesAr.push({
               ...element,
                taxName: item.name,
                taxRate: item.rate,
             })
          });
          });
          
         accountsArray = taxesAr;


      } 
      else{
             accountsArray = (response.body[entName]).map(item => ({ ...item }));
      }

    resData = accountsArray
    
   }
    const mapping = await Mapping.find({typeId:req.params.id}, { _id: 0 }).sort({ attrId: 1 });;
     
      
    const results = resData.map(item => {
      const newObj = {};
      mapping.forEach(map => {
        if (item.hasOwnProperty(map.attrName)) {
         // console.log(item);
         
          newObj[map.attrId] = item[map.attrName];
        }
      });
      return newObj;
    });
   //console.log(results);
   
    res.json([results,mapping]);

  } catch (err) {
    console.log(err);
 
    let errorMsg;
   if (JSON.parse(err).response?.statusCode === 429) {
      const headers = JSON.parse(err).response.headers;
      const rateProblem = headers['x-rate-limit-problem'];

      if (rateProblem === 'day') {
        errorMsg = "Day limit reached please try after some time"
      }
      else if(rateProblem === 'minute') {
        errorMsg = "Minute limit reached please try after some minutes"
      }
      else{
         errorMsg = "App limit reached please contact Xero"
      }
    }
    else{
      errorMsg ="ServerError"
    }

     res.json({error:"Srv",errMsg:errorMsg})
  }
 
};



exports.getFilter =async (req, res) => {
try {
   
    const token = req.body.sessionKey;
   // console.log(token);
    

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

   
   const id = Number(req.params.id);
    if (!id) return res.json({ error: "Ent", errMsg: 'Entity ID required' });
    //console.log(id);
     const dbEntity = await Entity.findOne({id:id})
    if (!dbEntity) return res.json({ error: "Ent", errMsg: 'Entity not found' });
     
    //console.log(dbEntity);
     
    const response =  await xero.accountingApi[dbEntity.method](tenantId, null);
      
    
   const entName = toCamelCase(dbEntity.name);
   
    let TypeArray =[];
   if (id == 1) {
       TypeArray = response.body[entName];
      //console.log(accountsArray);
     }
     else{
        TypeArray = (response.body[entName]).map(item => ({ ...item }));
    
     }
  
    
     const filterableFieldsMap = {
      1: ["name", "type", "status", "code"],
      2: ["invoiceNumber","status", "type", "dueDate"],
      3: ["amount","date", "paymentType", "status"],
      4: ["type","date", "creditNoteNumber", "status"],
      5: ["name", "contactStatus", "isCustomer", "isSupplier"],
      6: ["type","date", "total", "status"],
      7: ["reference","date", "amount", "fromBankTransactionID"],
      8: ["code", "name", "isSold", "inventoryAssetAccountCode"],
      9: ["narration", "date", "status", ],
      10: ["type","date", "purchaseOrderNumber", "status"],
      11: ["firstName", "lastName", "gender", "startDate"],
      12: ["amountDue", "receiptID", "total", "status"],
      13: ["name", "reportTaxType", "status", "effectiveRate"]
    };
  
    const allowedFields = filterableFieldsMap[id] || [];

  //console.log(allowedFields);

    const fieldNames = await Mapping.find({ 
    typeId: id,
    attrName: { $in: allowedFields }  
    }, { _id: 0 } ).sort({ attrId: 1 });

  //console.log(fieldNames);
   
   let ListData ={};
   
    
    fieldNames.forEach((key) => {
      if (TypeArray.length > 0) {
        if (TypeArray[0].hasOwnProperty(key.attrName)) {
            if(key.dataType == 3){
              ListData[String(key.attrId)]  = [...new Set(TypeArray.map(item => item[key.attrName]))];

            }
          }
      }
      
      
    });
  // console.log(ListData);
    let resData=[];
    if(ListData){
         resData = [fieldNames, ListData];
    }
    else{
      resData = [fieldNames]
    }
    //console.log(resData);
    
     res.json(resData)


  } catch (err) {
    console.log(err);
    console.log(err);
   res.json({error:"Srv",errMsg:"ServerError"})
  }
 
};


exports.saveFilter =async (req, res) => {
try {
   
    const token = req.body.sessionKey;
   // console.log(token);
    

     if (!token) {
        return res.status(401).end()
      }
     let email;
      const result = tokenData.verifyToken(token);
      // console.log(result);
        if (result.expired) {
           return res.json({ error: "Tkn", errMsg: 'Session Expired. Please login.' });
           
         }
         else if(!result.expired && !result.valid){
           return res.json({ error: "Tkn", errMsg: 'Invalid Session' });
           
         }
        
   // console.log("token verified");
   
    if(result.decoded){
       email = result.decoded.email
    }
    

     
    let session = await Session.findOne({ userId: email });
    let tokenset = session.tokenSet

     
      if (!session || !session.tokenSet) {
       return res.status(401).json({ success: false, message: "No session found" });
     }
    //console.log(tokens);
    await setToken(tokenset);
   // await refreshTokenIfNeeded(); 

   //console.log(xero._tokenSet);
   await Session.updateOne(
      { userId: email },
      { $set: {tokenSet:xero._tokenSet} },
      { upsert: true }
    );
    
    
    const tenantId = xero._tenants[0].tenantId;
    

     const sendData =JSON.parse(req.body.inputObjs)[0];
     //console.log(req.body.inputObjs);
   const  filters  = sendData;

   const allEmpty = Object.values(filters).every(
      value => value === null || value === undefined || value === ''
    );

    if (allEmpty) {
      filterData = [];
    } else {
     
   
    const id = Number(req.params.id);
    if (!id) return res.json({ error: "Ent", errMsg: 'Entity ID required' });
    //console.log(id);
     const dbEntity = await Entity.findOne({id:id})
    if (!dbEntity) return res.json({ error: "Ent", errMsg: 'Entity not found' });
   // console.log(dbEntity);
   let typeName = toSingular(dbEntity.method);
        console.log(typeName);
        const entName = toCamelCase(dbEntity.name);

const where = Object.entries(filters)
  .filter(([_, value]) => value !== null && value !== undefined && value !== '')
  .map(([key, value]) => `${capitalizeFirstLetter(key)}=="${value}"`)
  .join('&&'); // change to '||' if you want OR logic
   
  console.log(where);
    const response =  await xero.accountingApi[dbEntity.method](tenantId, null,  where );
    console.log((response.body[entName]).map(item => ({ ...item })));
    

     let TypeArray =[];
   if (id == 1) {
       TypeArray = response.body[entName];
      //console.log(accountsArray);
     }
     else if (id == 2 || id == 4 || id ==6) {
         

         
          let dataLines = (response.body[entName]).map(item => ({ ...item }));
          let idName = toSingular(entName);
          
          
          
          //dataLines = dataLines.slice(0, 10);
          const allLineItems = [];
          console.log(dataLines.length);
           for (const element of dataLines) {
             serachId = element[idName+"ID"];
             
             
              const response1 = await xero.accountingApi[typeName](tenantId, serachId);
            
              if(dataLines.length > 60){
                 await new Promise(resolve => setTimeout(resolve, 1200)); 
              }
               

              const lineItems = response1.body[entName][0].lineItems;
              //  console.log(lineItems);
                
               lineItems.forEach(item => {
                  // Keep all original fields, but also ensure these are explicitly present
                  allLineItems.push({
                    ...element,  // spread all existing fields
                    description: item.description,
                    quantity: item.quantity,
                    unitAmount: item.unitAmount,
                    accountCode: item.accountCode,
                    name:element.contact?.name,
                   bankAccountCode:element.bankAccount?.code,
                    accountName:element.bankAccount?.name,
                    //itemName:item.item.name,
                    //itemCode:item.item.code,

                  });
                });

            
           }
          // console.log(allLineItems[0]);
           TypeArray = allLineItems
      }
        else if(id == 3){
         
          let payments = (response.body[entName]).map(item => ({
              ...item, 
              invoiceNumber: item.invoice?.invoiceNumber ,
              code:item.account?.code
          }));
         TypeArray =payments


      } 
         else if( id == 10){
         let importOrder = [];
          let orders = (response.body[entName]).map(item => ({...item}));

          orders.forEach(element => {
            element.lineItems.forEach(item => {
             importOrder.push({
               ...element,
               name: element.contact?.name ,
                contactID : element.contact?.contactID,
                description: item.description,
                quantity: item.quantity,
                unitAmount: item.unitAmount,
                accountCode: item.accountCode,
             })
          });
          });
          
         TypeArray = importOrder;

        

      } 
       else if(id == 12){
         
          let expense = (response.body[entName]).map(item => ({
              ...item, 
              emailAddress: item.user?.emailAddress ,
              firstName: item.user?.firstName ,
              lastName: item.user?.lastName ,
              userID:item.user.userID,

          }));
         TypeArray = expense


      } 
       else if(id ==7){
         
          let txns = (response.body[entName]).map(item => ({
              ...item, 
              toAccountCode: item.toBankAccount?.code,
              fromAccountCode: item.fromBankAccount?.code,
              toAccountName: item.toBankAccount?.name,
              fromAccountName: item.fromBankAccount?.name,
          }));
         TypeArray = txns


      }
     
       else if(id == 9){
        // let journalArr=[];
          let journals = (response.body[entName]).map(item => ({ ...item }));
         
          
         const allLineItems = [];
           for (const jrl of journals) {
              const response = await xero.accountingApi.getManualJournal(tenantId, jrl.manualJournalID);
            
              const lineItems = response.body.manualJournals[0].journalLines;
              console.log(lineItems);
               lineItems.forEach(item => {
                  // Keep all original fields, but also ensure these are explicitly present
                  allLineItems.push({
                    ...jrl,  // spread all existing fields
                    accountCode: item.accountCode,
                    lineAmount: item.lineAmount,
                    description: item.description,
                    accountType: item.accountType,

                  });
                });

            
           }
           console.log(allLineItems[0]);
           TypeArray = allLineItems


      }
       else if(id == 13){

        let taxesAr = [];
          let taxes = (response.body[entName]).map(item => ({...item}));

          taxes.forEach(element => {
            element.taxComponents.forEach(item => {
             taxesAr.push({
               ...element,
                taxName: item.name,
                taxRate: item.rate,
             })
          });
          });
          
         TypeArray = taxesAr;


      } 
     else{
        TypeArray = (response.body[entName]).map(item => ({ ...item }));
       // console.log(accountsArray);
     }
  
    filterData = TypeArray;
    }
    res.json(filterData);
    
   

  } catch (err) {
    

    console.log(JSON.parse(err).response);
    let errorMsg;

    if (JSON.parse(err).response?.statusCode === 429) {
      const headers = JSON.parse(err).response.headers;
      const rateProblem = headers['x-rate-limit-problem'];

      if (rateProblem === 'day') {
        errorMsg = "Day limit reached please try after some time"
      }
      else if(rateProblem === 'minute') {
        errorMsg = "Minute limit reached please try after some minutes"
      }
      else{
         errorMsg = "App limit reached please contact Xero"
      }
    }
    else{
      errorMsg ="ServerError"
    }

     res.json({error:"Srv",errMsg:errorMsg})
  }
 
};

function toCamelCase(str) {
  return str
    .replace(/(?:^\w|[A-Z]|\b\w)/g, (word, index) =>
      index === 0 ? word.toLowerCase() : word.toUpperCase()
    )
    .replace(/\s+/g, '');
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

function capitalizeFirstLetter(str) {
  return str.charAt(0).toUpperCase() + str.slice(1);
}
