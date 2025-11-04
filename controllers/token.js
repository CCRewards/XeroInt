const jwt = require("jsonwebtoken")

const jwtKey = "my_secret"
const jwtExpirySeconds = '5h'



module.exports.createToken= function (email) {

    return jwt.sign({ email }, jwtKey, {
           algorithm: "HS256",
        expiresIn: jwtExpirySeconds,
         })

};
module.exports.verifyToken= function (token) {
    
    try {
    const decoded = jwt.verify(token, jwtKey); // will throw if expired
    console.log("Valid token:", decoded);
    
    return {
      valid: true,
      expired: false,
      decoded,
    };
  } catch (err) {
    if (err.name === "TokenExpiredError") {
      console.log("Token expired at:", err.expiredAt);

        // const email = jwt.decode(token).email
        // const refreshtoken= jwt.sign({ email }, jwtKey, {
        // 		algorithm: "HS256",
        //  		expiresIn: jwtExpirySeconds,
        //  	});

     return {
        valid: false,
        expired: true,
        //email:email,
       // refreshtoken,
      };
    } else {
      console.log("Invalid token:", err.message);
       return {
        valid: false,
        expired: false,
        error: err.message,
      };
    }
  }
   
};
exports.renewToken =  async(req,res,next)=>{
  const email =req.body.userid
    const refreshtoken= jwt.sign({ email }, jwtKey, {
        		algorithm: "HS256",
         		expiresIn: jwtExpirySeconds,
         	});
    res.send({refreshToken:refreshtoken});
    
}
