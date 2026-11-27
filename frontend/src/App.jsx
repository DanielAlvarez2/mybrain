import { useState, useEffect } from 'react'
import './App.css'
import { PiSquare } from "react-icons/pi";
import { PiCheckSquareDuotone } from "react-icons/pi";

export default function App() {

    const BASE_URL =    (process.env.NODE_ENV == 'production') ? 
                        'https://mybrain-8bpo.onrender.com' :
                        'http://localhost:1111'

    const [pixels, setPixels] = useState('')
    function getPixels(){
        fetch(`${BASE_URL}/api/pixels`)
          .then(res=>res.json())
          .then(json=>setPixels(json))
          .catch(err=>console.log(err))
    }
    useEffect(()=>getPixels(),[])

    function getLastActiveDay(){
      fetch(`${BASE_URL}/api/last-active-day`)
        .then(res=>res.json())
        .then(json=>json == 'refresh' && window.location.reload())
        .catch(err=>console.log(err))
    }
    useEffect(()=>getLastActiveDay(),[])



    const [appointments, setAppointments] = useState([])
    const [today, setToday] = useState(Date().slice(0,10))
    const [militaryHour, setMilitaryHour] = useState(Date().slice(16,18))
    const [minute, setMinute] = useState(Date().slice(19,21))

    useEffect(()=>{
        getAppointments()
        setTimeout(()=>{
          window.location.reload()
        },1800000)
        setInterval(()=>{
          setMinute(Date().slice(19,21))
          setMilitaryHour(Date().slice(16,18))
        },60000)
    },[])
    const [birthdays, setBirthdays] = useState([])

    const getBirthdays = ()=>{
      fetch(`${BASE_URL}/api/birthday`)
        .then(res=>res.json())
        .then(json=>setBirthdays(json))
        .catch(err=>console.log(err))
    }
    useEffect(()=>getBirthdays(),[])


    function getAppointments(){
        fetch(`${BASE_URL}/api/appointments`)
            .then(res=>res.json())
            .then(json=>setAppointments(json))
            .catch(err=>console.log(err))
    }

    async function markSubtask1Incomplete(id){
      await fetch(`${BASE_URL}/api/toggle-task1-completed/${id}`,{method:'PUT',
                                                            headers:{'Content-Type':'application/json'},
                                                            body: JSON.stringify({subtask1status:'incomplete'})
      })
        .then(getAppointments)
        .catch(err=>console.log(err))
    }


    async function markSubtask1Completed(id){
      await fetch(`${BASE_URL}/api/toggle-task1-completed/${id}`,{method:'PUT',
                                                            headers:{'Content-Type':'application/json'},
                                                            body: JSON.stringify({subtask1status:'completed'})
      })
        .then(getAppointments)
        .catch(err=>console.log(err))
    }

    async function markSubtask2Incomplete(id){
      await fetch(`${BASE_URL}/api/toggle-task2-completed/${id}`,{method:'PUT',
                                                            headers:{'Content-Type':'application/json'},
                                                            body: JSON.stringify({subtask2status:'incomplete'})
      })
        .then(getAppointments)
        .catch(err=>console.log(err))
    }


    async function markSubtask2Completed(id){
      await fetch(`${BASE_URL}/api/toggle-task2-completed/${id}`,{method:'PUT',
                                                            headers:{'Content-Type':'application/json'},
                                                            body: JSON.stringify({subtask2status:'completed'})
      })
        .then(getAppointments)
        .catch(err=>console.log(err))
    }

    async function markSubtask3Incomplete(id){
      await fetch(`${BASE_URL}/api/toggle-task3-completed/${id}`,{method:'PUT',
                                                            headers:{'Content-Type':'application/json'},
                                                            body: JSON.stringify({subtask3status:'incomplete'})
      })
        .then(getAppointments)
        .catch(err=>console.log(err))
    }


    async function markSubtask3Completed(id){
      await fetch(`${BASE_URL}/api/toggle-task3-completed/${id}`,{method:'PUT',
                                                            headers:{'Content-Type':'application/json'},
                                                            body: JSON.stringify({subtask3status:'completed'})
      })
        .then(getAppointments)
        .catch(err=>console.log(err))
    }

    async function markCompleted(id){
      await fetch(`${BASE_URL}/api/toggle-completed/${id}`,{method:'PUT',
                                                            headers:{'Content-Type':'application/json'},
                                                            body: JSON.stringify({status:'completed'})
      })
        .then(getAppointments)
        .catch(err=>console.log(err))
    }

    async function markIncomplete(id){
      await fetch(`${BASE_URL}/api/toggle-completed/${id}`,{method:'PUT',
                                                            headers:{'Content-Type':'application/json'},
                                                            body: JSON.stringify({status:'incomplete'})
      })
        .then(getAppointments)
        .catch(err=>console.log(err))
    }

  return (
    <>
      <div className='wrapper'>
        <div className='dads-phone'>


                    <h1 style={{display:'flex',
                                gap:'10px',
                                marginBottom:'5px',
                                alignItems:'center',
                                justifyContent:'center'}}>
                        <img src='./brain.png' width='60px' />
                        <span>MYbrain</span>
                    </h1>
                    <hr/>     
          
          
            <main>
                <div className='sticky'>
                    <h2>{today}</h2>
                    {
                      militaryHour == '00' ?
                        <h2>12:{minute}am</h2>
                      :
                        <h2>{militaryHour > 12 ? `${militaryHour - 12}` : militaryHour}:{minute}{militaryHour > 11 ? 'pm' : 'am'}</h2>
                    }
                    <br/>
                </div>{/* .sticky */}

                  <div style={{fontSize:`${pixels}px`}}>
                  
                  {(Date().slice(0,3) == 'Sat' || Date().slice(0,3) == 'Sun') &&  <>
                                                    <div style={{ background:'red',
                                                                  
                                                                  padding:'2px 0',
                                                                  textAlign:'center',
                                                                  color:'white'}}>
                                                      The girls do NOT<br/> 
                                                      have school today
                                                    </div><br/>
                                                  </>}



                  {appointments.map(appointment=>{
                      return(
                          appointment.month == Date().slice(4,7) &&  
                          appointment.day == Date().slice(8,10) &&  
                          appointment.year == Date().slice(11,15) &&  

                          <div key={appointment._id} style={{display:'flex',flexDirection:'column',gap:'0px',alignItems:'flex-start'}}>
                            <div style={{display:'flex',alignItems:'center',gap:'10px'}}>
                            <div>
                              {
                                appointment.status == 'completed' ? 
                                  <PiCheckSquareDuotone style={{cursor:'pointer'}} onClick={()=>markIncomplete(appointment._id)} /> 
                                : 
                                  <PiSquare style={{cursor:'pointer'}} onClick={()=>markCompleted(appointment._id)} />
                              }
                              
                              
                            </div>

                            <div>
                              <span className={appointment.status == 'completed' && 'strikethrough'}>
                                <span style={{color:'black'}}>
                                      <b>
                                      {appointment.hour != '99' && 
                                          <>
                                            <span>
                                                {appointment.hour}:
                                                {appointment.minute < 10 ? '0'+appointment.minute : appointment.minute}
                                                {appointment.ampm}
                                            </span>
                                            <br/>                                    
                                          </>
                                      } 
                                      </b>
                                      {appointment.title}<br/>
                                      <span className='description'>
                                        {appointment.description && <>{appointment.description}</>}
                                      </span>
                                      
                                </span>
                              </span>
                            </div>   
</div>

                            <div>
                                      {appointment.subtask1 && 
                                        <div style={{display:'flex',paddingLeft:'40px'}}>
                                          <div>
                                            {
                                              appointment.subtask1status == 'completed' ? 
                                              <PiCheckSquareDuotone style={{cursor:'pointer'}} onClick={()=>markSubtask1Incomplete(appointment._id)} /> 
                                              : 
                                              <PiSquare style={{cursor:'pointer'}} onClick={()=>markSubtask1Completed(appointment._id)} />
                                            }
                                          </div>
                                          <div className={appointment.subtask1status == 'completed' && 'strikethrough'}>&nbsp;<span style={{color:'black'}}>{appointment.subtask1}</span></div>
                                        </div>
                                      }
                                      {appointment.subtask2 && 
                                        <div style={{display:'flex',paddingLeft:'40px'}}>
                                          <div>
                                            {
                                              appointment.subtask2status == 'completed' ? 
                                              <PiCheckSquareDuotone style={{cursor:'pointer'}} onClick={()=>markSubtask2Incomplete(appointment._id)} /> 
                                              : 
                                              <PiSquare style={{cursor:'pointer'}} onClick={()=>markSubtask2Completed(appointment._id)} />
                                            }
                                          </div>
                                          <div className={appointment.subtask2status == 'completed' && 'strikethrough'}>&nbsp;<span style={{color:'black'}}>{appointment.subtask2}</span></div>
                                        </div>
                                      }
                                      {appointment.subtask3 && 
                                        <div style={{display:'flex',paddingLeft:'40px'}}>
                                          <div>
                                            {
                                              appointment.subtask3status == 'completed' ? 
                                              <PiCheckSquareDuotone style={{cursor:'pointer'}} onClick={()=>markSubtask3Incomplete(appointment._id)} /> 
                                              : 
                                              <PiSquare style={{cursor:'pointer'}} onClick={()=>markSubtask3Completed(appointment._id)} />
                                            }
                                          </div>
                                          <div className={appointment.subtask3status == 'completed' && 'strikethrough'}>&nbsp;<span style={{color:'black'}}>{appointment.subtask3}</span></div>
                                        </div>
                                      }

                            </div>                                   
                          <br/>
                          </div>
                      )
                  })}

                {birthdays.map(bday=>{
                  return(
                      (Date().slice(4,7) == bday.month && Date().slice(8,11) == bday.day) &&
                          <div key={bday._id}>
                            <div className='dad-display-bday'>
                              Today is<br/>
                              {bday.name}'s Birthday!<br/>
                              {bday.description && <>{bday.description}<br/></>}
                              {bday.year &&  <>
                                                Turning {Date().slice(11,15)-bday.year} today<br/>
                                              </>}
                            </div>                      
                            <br/>
                          </div>              
                  )
                })}
              </div>{/* fontSize */}

            </main>
            
        </div>{/* .dads-phone */}
      </div>{/* .wrapper */}
    </>
  )
}
