// let express= require("express")
// let app = express()
// app.use(express.json())
//  app.get('/',(req,res)=>{
//     res.send("chal rha hai ")
//  })
//  app.get('/profile/:username',(req,res)=>{
//    console.log( req.params.username)
//     res.send(req.params.username)
//  })
//  app.listen('2000',()=>{
//     console.log('serverrrrrr');


//  })


// let express=require('express')
// let app = express();
// app.use(express.json())
// let path = require('path')
// app.set('view engine','ejs')
// app.use(express.static(path.join(__dirname,'public')))
// app.get('/',(req,res)=>{
//     res.render('index')

// })
// app.get('/profile/:username',(req,res)=>{
//     res.send(`welcome, ${req.params.username}`)

// })

//  app.listen('2000',()=>{
//     console.log('serverrr runnnnn')

//  })






let express = require("express")
let mongoose = require('mongoose')
let users = require("./data/db.js")
let bcrypt=require("bcryptjs")
let jwt = require("jsonwebtoken")
mongoose.connect("mongodb://127.0.0.1:27017/db").then(() => {
    console.log("db connected.......");


})
let app = express()
app.use(express.json())



app.post("/addme", async (req, res) => {
    let { name, email, password,role } = req.body
    try {
        let existingUser = await users.findOne({ email })
        let hash=  await bcrypt.hash(password,10)

        if (existingUser) {
            return res.status(409).send("email use me hai beta")
        }

        await users.create({
            name, password:hash, email,role
        })
        return res.status(201).send({
            msg:"user add ho gaya jiiii.......",
            password:hash
        })

    } catch (err) {
        res.send(err)
    }
})


app.post("/login" ,async(req,res) =>{
    let { email,password}=req.body

    let check =  await users.findOne({email})
    if(!check ){
        return res.status(401).send('email galat hai beta ')
    }
   let check1=await bcrypt.compare(password,check.password)
   if(!check1){
    return res.status(401).send("password check kar beta pehle galat hai ........")   }

    let token = jwt.sign({id:check._id,email:check.email,role:check.role},"key")

    return res.status(201).json({
        message:"Login Hooo gayyaaaaa betaaaa.......",
        token:token

    })
})

// const auth =(req,res,next)=>{
//     let token = req.headers.authorization
//     if (!token){
//         return res.json("aap ka token galat hai")
//     }
//   let vaildtoken=  jwt.verify(token,"key")
//   req.user=vaildtoken
//   next()
// }
// let rolecheck=(role)=>{
//     return(req,res,next)=>{
//         if(req.user.role!==role){
//             res.send("aap yaha nahi jaa skte ")
//         }
//         next()
//     }
// }

let auth =(req,res,next)=>{
  let token =   req.headers.authorization
  if(!token){
    return res.status(401).send("token check kro ")
  }

  try {
    req.user = jwt.verify(token,"key")
    next()
  } catch (err) {
    return res.status(401).send("invalid token")
  }
  
}

let rolecheck=(role)=>{
    return (req,res,next)=>{
        if(req.user.role!==role){
            return res.send("yaha sirf admin jayenga ")
        }
        next()
    }
}
app.get("/admin",auth,rolecheck("admin"),(req,res)=>{
    res.send("welcome to admin dashboard")



})


app.get('/me',auth,async(req,res)=>{
    try{
   let info =  await users.findById(req.user.id)
   if(!info){
    res.send("user nahi hai ")
   }
   res.json({
   info
   })
}catch(err){
    res.send(err)
}

    
})


app.put("/change",auth,async(req,res)=>{
    let { name,email,role}=req.body
    let upuser=await users.findByIdAndUpdate(req.user.id,{
        name:name,
        email:email,
        role:role

    })
    if(!upuser){
        return res.send("user invalid hai ")
    }
    res.json({
        message:"user update ho ghay dekh leeeee",
        name:upuser.name,
        email:upuser.email,
        role:upuser.role
    })
})
app.listen("3000", () => {
    console.log("server........")
    ;
})
