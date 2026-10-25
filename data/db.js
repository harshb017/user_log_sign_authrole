let mongoose= require('mongoose')

let schematype= mongoose.Schema({
    name:{
        type:String
    }, email:{
        type:String
    }, password:{
        type:String
    },role:{
        type:String,
        enum:["admin","user"],
        default:"user"
    }
})

let users=mongoose.model('users',schematype)
module.exports=users