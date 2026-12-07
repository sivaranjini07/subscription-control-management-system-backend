const {Schema}=require('mongoose')
const {ROLES}=require('./constants')
const User=new Schema({
    name:{type:String,required:true,trim:true},
    email:{type:String,required:true,trim:true,unique:true},
    password:{type:String,required:true,trim:true,select:false},
    role:{type:String,enum:ROLES,required:true},
    active:{type:Boolean,required:true,default:true},
},{
    timestamps:true,
    toJSON:{
        transform(doc, ret){
            delete ret.password;
            return ret;
        },
    },
    toObject:{
        transform(doc, ret){
            delete ret.password;
            return ret;
        }
}});
UserSchema.index({role:1,active:1});

module.exports = mongoose.model('User', UserSchema);