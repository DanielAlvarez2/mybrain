const express = require('express')
const mongoose = require('mongoose')
const cors = require('cors')
const Note = require('./models/Note.js')
const Birthday = require('./models/Birthday.js')
const Appointment = require('./models/Appointment.js')
const Pixels = require('./models/Pixels.js')
const LastActiveDay = require('./models/LastActiveDay.js')

const app = express()
app.use(express.json())
app.use(express.urlencoded({extended:true}))
app.use(cors())

console.log('');
(async()=>{
    try{
        await mongoose.connect(process.env.MONGODB_URI)
        console.log('Database Connected')
    }catch(err){
        console.log(err)
    }
})()
app.get('/api/last-active-day', async(req,res)=>{
    try{
        const allDays = await LastActiveDay.find()
        if (allDays.length == 0) {
            await Appointment.updateMany(
                {status:'completed'},
                {$set:{status:'incomplete'}}
            )
            await LastActiveDay.create({day:Date().slice(0,15)})
            res.json('refresh')
        }
        if (allDays[0].day != Date().slice(0,15)){
            await Appointment.updateMany(
                {status:'completed'},
                {$set:{status:'incomplete'}}
            )
            await LastActiveDay.findByIdAndUpdate({_id:allDays[0].id},{day:Date().slice(0,15)})
            res.json('refresh')
        }
        res.json('do not refresh')
    }catch(err){
        console.log(err)
    }
})
app.get('/api/pixels', async(req,res)=>{
    try{
        console.log('getting pixels')
        const pixels = await Pixels.find()
        console.log(pixels)
        if (pixels.length == 0) {
            console.log('db is empty')
            const newPixels = await Pixels.create({pixels:30})
            console.log(newPixels)
            res.json('30')
        }else{
            res.json(pixels[0].pixels)
            console.log('db is NOT empty')
        }
    }catch(err){
        console.log(err)
    }
})
app.get('/api/pixels/:change',async(req,res)=>{
    try{
        const change = req.params.change
        const currentPixels = await Pixels.find()
        if (change == 'minus'){
            await Pixels.findByIdAndUpdate(
                {_id: currentPixels[0]._id},
                {pixels: currentPixels[0].pixels - 1})
            res.json(currentPixels[0].pixels - 1)
        }
        if (change == 'plus'){
            await Pixels.findByIdAndUpdate(
                {_id: currentPixels[0]._id},
                {pixels: currentPixels[0].pixels + 1})
            res.json(currentPixels[0].pixels + 1)
        }
    }catch(err){
        console.log(err)
    }
})
app.put('/api/pixels', async(req,res)=>{
    try{
        const pixels = await Pixels.find()
        if (!pixels) {
            const newPixels = await Pixels.create({pixels:30})
            res.json(newPixels)
        }else{
            const newPixels = await Pixels.findOneAndUpdate({pixels:{$gt:0}},
                                                            {$set:{pixels:req.body.pixels}},
                                                            {new:true}
            )
            res.json(newPixels)
        }
    }catch(err){
        console.log(err)
    }
})
app.post('/api/appointment', async(req,res)=>{
    console.log('req.body.subtask1' + req.body.subtask1)
    try{
        let monthNum;
        if (req.body.month == 'Jan'){monthNum = 1
        }else if(req.body.month == 'Feb'){monthNum=2
        }else if(req.body.month == 'Mar'){monthNum=3
        }else if(req.body.month == 'Apr'){monthNum=4
        }else if(req.body.month == 'May'){monthNum=5
        }else if(req.body.month == 'Jun'){monthNum=6
        }else if(req.body.month == 'Jul'){monthNum=7
        }else if(req.body.month == 'Aug'){monthNum=8
        }else if(req.body.month == 'Sep'){monthNum=9
        }else if(req.body.month == 'Oct'){monthNum=10
        }else if(req.body.month == 'Nov'){monthNum=11
        }else if(req.body.month == 'Dec'){monthNum=12}

        let militaryHour
        console.log('req.body.hour')
        console.log(req.body.hour)
        console.log(typeof(req.body.hour))
        if (req.body.hour == '99'){
            militaryHour = 99
        }else{
            militaryHour = req.body.hour
            if(militaryHour == '12' && req.body.ampm == 'am') {
                militaryHour = 0
            }else if(militaryHour == '12' && req.body.ampm == 'pm'){
                militaryHour = 12
            }else if(req.body.ampm == 'pm') {
                militaryHour = Number(militaryHour) + 12
            }            
        }
        console.log('militaryHour:')
        console.log(militaryHour)

        let sequence;
        let sequenceYear = req.body.year
        let sequenceMonth = monthNum
        let sequenceDay = req.body.day
        let sequenceHour = militaryHour
        let sequenceMinute = req.body.minute
        if (monthNum < 10) sequenceMonth = '0' + monthNum
        if (sequenceDay < 10) sequenceDay = '0' + sequenceDay
        if (sequenceHour < 10) sequenceHour = '0' + sequenceHour
        sequenceMinute = req.body.minute
        sequence = sequenceYear + sequenceMonth + sequenceDay + sequenceHour + sequenceMinute

        if (req.body.hour && !req.body.ampm) req.body.ampm = 'am'
 
        await Appointment.create({
            title:req.body.title,
            description:req.body.description,
            subtask1: req.body.subtask1 ? req.body.subtask1 : '',
            subtask2: req.body.subtask2 ? req.body.subtask2 : '',
            subtask3: req.body.subtask3 ? req.body.subtask3 : '',
            year:req.body.year,
            month:req.body.month,
            monthNum,
            day:req.body.day,
            // completed:false,
            hour:req.body.hour,
            militaryHour,
            minute:req.body.minute,
            ampm:req.body.ampm,
            keep:req.body.keep == 'keep' ? true : false,
            eventType:req.body.eventType,
            sequence
        })
        console.log('Appointment Created')
        res.json('Appointment Created')
    }catch(err){
        console.log(err)
    }
})
app.put('/api/toggle-completed/:id', async(req,res)=>{
    try{
        const target = await Appointment.findById(req.params.id)
        if (!target.status){
            await Appointment.findByIdAndUpdate({_id:req.params.id},{$set:{status: 'completed'}})
        }else{
            await Appointment.findByIdAndUpdate({_id:req.params.id},{status: req.body.status})
        }
        res.json('Completed Toggled')
    }catch(err){
        console.log(err)
    }
})
app.put('/api/toggle-task1-completed/:id', async(req,res)=>{
    try{
        const target = await Appointment.findById(req.params.id)
        if (!target.subtask1status){
            await Appointment.findByIdAndUpdate({_id:req.params.id},{$set:{subtask1status: 'completed'}})
        }else{
            await Appointment.findByIdAndUpdate({_id:req.params.id},{subtask1status: req.body.subtask1status})
        }
        res.json('Completed Toggled')
    }catch(err){
        console.log(err)
    }
})
app.put('/api/toggle-task2-completed/:id', async(req,res)=>{
    try{
        const target = await Appointment.findById(req.params.id)
        if (!target.subtask2status){
            await Appointment.findByIdAndUpdate({_id:req.params.id},{$set:{subtask2status: 'completed'}})
        }else{
            await Appointment.findByIdAndUpdate({_id:req.params.id},{subtask2status: req.body.subtask2status})
        }
        res.json('Completed Toggled')
    }catch(err){
        console.log(err)
    }
})
app.put('/api/toggle-task3-completed/:id', async(req,res)=>{
    try{
        const target = await Appointment.findById(req.params.id)
        if (!target.subtask3status){
            await Appointment.findByIdAndUpdate({_id:req.params.id},{$set:{subtask3status: 'completed'}})
        }else{
            await Appointment.findByIdAndUpdate({_id:req.params.id},{subtask3status: req.body.subtask3status})
        }
        res.json('Completed Toggled')
    }catch(err){
        console.log(err)
    }
})
app.put('/api/appointment/:id', async(req,res)=>{
    try{
        let monthNum;
        if (req.body.month == 'Jan'){monthNum = 1
        }else if(req.body.month == 'Feb'){monthNum=2
        }else if(req.body.month == 'Mar'){monthNum=3
        }else if(req.body.month == 'Apr'){monthNum=4
        }else if(req.body.month == 'May'){monthNum=5
        }else if(req.body.month == 'Jun'){monthNum=6
        }else if(req.body.month == 'Jul'){monthNum=7
        }else if(req.body.month == 'Aug'){monthNum=8
        }else if(req.body.month == 'Sep'){monthNum=9
        }else if(req.body.month == 'Oct'){monthNum=10
        }else if(req.body.month == 'Nov'){monthNum=11
        }else if(req.body.month == 'Dec'){monthNum=12}

        let militaryHour = req.body.hour
        if(militaryHour == '12' && req.body.ampm == 'am') {
            militaryHour = 0
        }else if(militaryHour == '12' && req.body.ampm == 'pm'){
            militaryHour = 12
        }else if(req.body.ampm == 'pm') {
            militaryHour = Number(militaryHour) + 12
        }

        let sequence;
        let sequenceYear = req.body.year
        let sequenceMonth = monthNum
        let sequenceDay = req.body.day
        let sequenceHour = militaryHour
        let sequenceMinute = req.body.minute
        if (monthNum < 10) sequenceMonth = '0' + monthNum
        if (sequenceDay < 10) sequenceDay = '0' + sequenceDay
        if (sequenceHour < 10) sequenceHour = '0' + sequenceHour
        sequenceMinute = req.body.minute
        sequence = sequenceYear + sequenceMonth + sequenceDay + sequenceHour + sequenceMinute
        
        await Appointment.findByIdAndUpdate({_id:req.params.id},{   title:req.body.title,
                                                                    description:req.body.description,
                                                                    subtask1:req.body.subtask1,
                                                                    subtask2:req.body.subtask2,
                                                                    subtask3:req.body.subtask3,
                                                                    year:req.body.year,
                                                                    month:req.body.month,
                                                                    monthNum,
                                                                    day:req.body.day,
                                                                    hour:req.body.hour,
                                                                    militaryHour,
                                                                    minute:req.body.minute,
                                                                    ampm:req.body.ampm,
                                                                    sequence,
                                                                    keep:req.body.keep == 'keep' ? true : false,
                                                                    eventType:req.body.eventType
        })
        console.log('Appointment Updated')
        res.json('Appointment Updated')
    }catch(err){
        console.log(err)
    }
})
app.get('/api/appointments', async(req,res)=>{
    try{
        const allAppointments = await Appointment.find().sort({sequence:1})
        console.log('Get All Appointments')
        res.json(allAppointments)
    }catch(err){
        console.log(err)
    }
})
app.delete('/api/appointment/:id',async(req,res)=>{
    try{
        await Appointment.findByIdAndDelete(req.params.id)
        console.log('Appointment Deleted')
        res.json('Appointment Deleted')
    }catch(err){
        console.log(err)
    }
})
app.get('/api/history', async(req,res)=>{
    try{
        const history = await Appointment.find().sort({sequence:-1})
        console.log('Get History')
        res.json(history)
    }catch(err){
        console.log(err)
    }
})
app.post('/api/birthday', async(req,res)=>{
    try{
        let monthNum;
        if (req.body.month == 'Jan'){monthNum = 1
        }else if(req.body.month == 'Feb'){monthNum=2
        }else if(req.body.month == 'Mar'){monthNum=3
        }else if(req.body.month == 'Apr'){monthNum=4
        }else if(req.body.month == 'May'){monthNum=5
        }else if(req.body.month == 'Jun'){monthNum=6
        }else if(req.body.month == 'Jul'){monthNum=7
        }else if(req.body.month == 'Aug'){monthNum=8
        }else if(req.body.month == 'Sep'){monthNum=9
        }else if(req.body.month == 'Oct'){monthNum=10
        }else if(req.body.month == 'Nov'){monthNum=11
        }else if(req.body.month == 'Dec'){monthNum=12}

        await Birthday.create({
            name:req.body.name,
            month:req.body.month,
            monthNum,
            day:Number(req.body.day),
            year:req.body.year,
            description: req.body.description
        })
        console.log('Birthday Added to Database')
        res.json('Birthday Added to Database')
    }catch(err){
        console.log(err)
    }
})
app.delete('/api/birthday/:id', async(req,res)=>{
    try{
        await Birthday.findByIdAndDelete(req.params.id)
        console.log('Birthday Deleted from Database')
        res.json('Birthday Deleted from Database')
    }catch(err){
        console.log(err)
    }
})
app.get('/api/birthday', async(req,res)=>{
    try{
        const allBirthdays = await Birthday.find().sort({monthNum:1, day:1})
        console.log('Get All Birthdays')
        res.json(allBirthdays)
    }catch(err){
        console.log(err)
    }
})
app.get('/api/birthday/:id', async(req,res)=>{
    try{
        const birthday = await Birthday.findById(req.params.id)
        console.log(birthday)
        res.json(birthday)
    }catch(err){
        console.log(err)
    }
})
app.put('/api/birthday/:id', async(req,res)=>{
    try{
        let monthNum;
        if (req.body.month == 'Jan'){monthNum = 1
        }else if(req.body.month == 'Feb'){monthNum=2
        }else if(req.body.month == 'Mar'){monthNum=3
        }else if(req.body.month == 'Apr'){monthNum=4
        }else if(req.body.month == 'May'){monthNum=5
        }else if(req.body.month == 'Jun'){monthNum=6
        }else if(req.body.month == 'Jul'){monthNum=7
        }else if(req.body.month == 'Aug'){monthNum=8
        }else if(req.body.month == 'Sep'){monthNum=9
        }else if(req.body.month == 'Oct'){monthNum=10
        }else if(req.body.month == 'Nov'){monthNum=11
        }else if(req.body.month == 'Dec'){monthNum=12}

        await Birthday.findByIdAndUpdate({_id:req.params.id},{
                                                                name: req.body.name,
                                                                month: req.body.month,
                                                                monthNum,
                                                                day: req.body.day,
                                                                year: req.body.year,
                                                                description: req.body.description
        })
        console.log('Birthday Updated')
        res.json('Birthday Updated')
    }catch(err){
        console.log(err)
    }
})
app.post('/api/note', async(req,res)=>{
    try{
        await Note.create({
            note:req.body.note
        })
        console.log('Note Added to Database')
        res.json('Note Added to Database')
    }catch(err){
        console.log(err)
    }
})
app.delete('/api/note/:id', async(req,res)=>{
    try{
        await Note.findByIdAndDelete(req.params.id)
        console.log('Note Deleted from Database')
        res.json('Note Deleted from Database')
    }catch(err){
        console.log(err)
    }
})
app.get('/api/note', async(req,res)=>{
    try{
        const allNotes = await Note.find()
        res.json(allNotes)
    }catch(err){
        console.log(err)
    }
})
app.get('/api/note/:id', async(req,res)=>{
    try{
        const note = await Note.findById(req.params.id)
        console.log(note)
        res.json(note)
    }catch(err){
        console.log(err)
    }
})
app.put('/api/note/:id', async(req,res)=>{
    try{
        await Note.findByIdAndUpdate({_id:req.params.id},{note:req.body.note})
        console.log('Note Updated in Database')
        res.json('Note Updated in Database')
    }catch(err){
        console.log(err)
    }
})
const PORT = process.env.PORT || 1111
app.listen(PORT, ()=> console.log(`Server Listening on Port: ${PORT}`))

