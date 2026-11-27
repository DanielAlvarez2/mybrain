const mongoose = require('mongoose')

const AppointmentSchema = new mongoose.Schema({
    title: {type:String},
    description: {type:String},
    subtask1:{type:String},
    subtask2:{type:String},
    subtask3:{type:String},
    subtask3status:{type:String},
    subtask2status:{type:String},
    subtask1status:{type:String},
    year: {type:Number},
    month: {type:String},
    monthNum: {type:Number},
    day: {type:Number},
    hour: {type:Number},
    militaryHour: {type:Number},
    minute: {type:Number},
    ampm:{type:String},
    keep: {type:Boolean},
    status: {type:String},
    eventType: {type:String},
    sequence:{type:Number}
},{timestamps:true})

module.exports = mongoose.model('Appointment', AppointmentSchema)
