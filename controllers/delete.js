const { xero, setToken } = require("./xeroClient");
const {  Session , Entity } = require('../model/login');
const  { Mapping }  = require("../model/export"); 
const tokenData = require('./token');


exports.deleteRows =async (req, res) => {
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

   console.log(xero._tokenSet);
   await Session.updateOne(
      { userId: email },
      { $set: {tokenSet:xero._tokenSet} },
      { upsert: true }
    );
    
    
    const tenantId = xero._tenants[0].tenantId;

  const sendData = JSON.parse(req.body.inputObjs);
    
 
  //console.log(sendData[0]);
 const id = Number(req.params.id);
   const mapping = await Mapping.find({typeId:id}, { _id: 0 }).sort({ attrId: 1 });;
     //console.log(mapping);
 
    if (!id) return res.status(400).json({ error: "Entity ID required" });
    console.log(id);
     const dbEntity = await Entity.findOne({id:id})
    if (!dbEntity) return res.status(400).json({ error: "Entity not found" });
    console.log(dbEntity);
    const entName = toCamelCase(dbEntity.name);
    let deleteName = "delete" + dbEntity.name.replace(/\s+/g, '');
     deleteName = toSingular(deleteName);

      let updateName = "update" + dbEntity.name.replace(/\s+/g, '');
   updateName = toSingular(updateName);

  const dltRows = sendData[0].map(r => {
  let obj = {};
    mapping.forEach(m => {
      obj[m.attrName] = r[m.attrId];
      obj["rowid"] = r["rowid"];
    });
    return obj;
  });


  let attrAr=[{1 : "100",2:"124",8:"130",5:"141",11:'163',13:'133',3:"329",4:"456",6:"604",9:"449",10:"702",12:"809"}];
  
  let attrValue = mapping.find(x=>x.attrId == attrAr[0][id]).attrName;
   
let serachValue = capitalizeFirstLetter(attrValue);
let idName = toSingular(entName);
let deletedCount =0


       const results = [];
       const completeIds =[];
       for (const row of dltRows) {
      let searchId ;
      let resData ;
      let updateField;

console.log(row[attrValue]);
console.log(serachValue);

    if(attrValue == idName+"ID"){
      resData = row;
      searchId = row[attrValue];
      updateField = idName+"ID"
    }
    else{
       const dataResp = await xero.accountingApi[dbEntity.method](
        tenantId,
        null,
        `${serachValue}=="${row[attrValue]}"`
      );
     

      console.log(dataResp.body);
      if(dataResp.body[entName][0]){
        if(dataResp.body[entName][0][idName+"ID"]){
        searchId =  dataResp.body[entName][0][idName+"ID"];
         updateField = idName+"ID"
        }
        else{
          searchId =  row[attrValue];
          updateField = attrValue
        }
        resData = dataResp.body[entName][0];
      
      }
      else{
          const res = await xero.accountingApi[dbEntity.method](tenantId);
          console.log(res.body[entName].find(p => p[attrValue] == row[attrValue]));
          
          searchId = res.body[entName].find(p => p[attrValue] == row[attrValue])[idName+"ID"];
          updateField = idName+"ID";
          resData = res.body[entName].find(p => p[attrValue] == row[attrValue]);
      }
    
      
      
    }

      if (!searchId) {
        console.log(`Not found`);

         results.push({
           statusMsg: [{ "Message": "Not found" }],
     
        });

        continue;
      }


    try {
      console.log(deleteName);
      let response;
      if(id == 1 ||id ==8 ||id ==3){
      if(completeIds.includes(searchId)){
        results.push({
              ...resData, 
              dltStatus: 1,
              statusMsg:  [{ "Message": "Deleted" }],
              rowid:row.rowid
            });
            deletedCount++
      }
      else{
       completeIds.push(searchId);
       let response;

        if (id === 3) {
          const paymentDelete = { status: 'DELETED' };
          response = await xero.accountingApi[deleteName](tenantId, searchId, paymentDelete);
        } else {
          response = await xero.accountingApi[deleteName](tenantId, searchId);
        }

        if(response){
          results.push({
              ...resData, 
              dltStatus: 1,
              statusMsg:  [{ "Message": "Deleted" }],
              rowid:row.rowid
            });
            deletedCount++
        }
      }
       
      }
      else{
        const statusMap = {
              2: 'VOIDED',
              5: 'ARCHIVED',
              11: 'INACTIVE',
              13:'DELETED',
              4:"DELETED",
              6:"DELETED",
              9:"VOIDED",
              10:"DELETED",
              12:"VOIDED"
            };

            
             let upData = {
              [entName]: [
                {
                  [updateField]: searchId,
                  status: statusMap[id] 
                }
              ]
            };

        
      console.log(updateName);
      console.log(upData);
      if(completeIds.includes(searchId)){
        results.push({
              ...resData, 
              dltStatus: 1,
              statusMsg:  [{ "Message": toTitleCase(statusMap[id]) }],
              rowid:row.rowid
            });

            deletedCount++
      }
      else{
          completeIds.push(searchId);

       response = await xero.accountingApi[updateName](tenantId, searchId,upData);
       console.log(response);
        if(response){
          results.push({
              ...resData, 
              dltStatus: 1,
              statusMsg:  [{ "Message": toTitleCase(statusMap[id]) }],
              rowid:row.rowid
            });
        }

        deletedCount++
      }

     

      }
      if(dltRows.length > 60){
        await new Promise(resolve => setTimeout(resolve, 1200)); 
     }
      
    } 
    catch (error) {
      console.log(error);

       let errorMsg;

    if (JSON.parse(error).response?.statusCode === 429) {
      const headers = JSON.parse(error).response.headers;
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

      return res.json({error:"Srv",errMsg:errorMsg})
    }

      console.log(JSON.parse(error).response.body);
      let errors = JSON.parse(error).response.body.Elements[0].ValidationErrors;
      results.push({
            ...resData, 
            dltStatus: -1,
            statusMsg:  errors ,
            rowid:row.rowid
            
          });
    }
   
    
    }

const resultData ={
  deleted : deletedCount,
  totRec : dltRows.length
}
    res.json([resultData,results]);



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

function capitalizeFirstLetter(str) {
  return str.charAt(0).toUpperCase() + str.slice(1);
}

function toCamelCase(str) {
  return str
    .replace(/(?:^\w|[A-Z]|\b\w)/g, (word, index) =>
      index === 0 ? word.toLowerCase() : word.toUpperCase()
    )
    .replace(/\s+/g, '');
}
function toTitleCase(word) {
  return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
}
function toSingular(word) {
  if (!word) return word;

  // Handle common plural endings
  if (word.endsWith('ies')) return word.slice(0, -3) + 'y';     
  if (word.endsWith('ves')) return word.slice(0, -3) + 'f';    
  if (/(ches|shes|xes|sses|zes)$/i.test(word)) return word.slice(0, -2);
           
  if (word.endsWith('s')) return word.slice(0, -1);            

  return word; 
}
