import axios from "axios"
import { useEffect,useState } from "react"
import { Appbar } from "../Components/AppBar"
import { Balance } from "../Components/Balance"
import { Users } from "../Components/Users"

export const Dashboard = () => {
    const [bal,setBal]=useState(null)
    const token = localStorage.getItem("token")

    useEffect(()=>{
        axios.get("http://localhost:3000/api/v1/account/balance",{
            headers:{authorization:`Bearer ${token}`}
        }).then(res => setBal(res.data.balance))
    },[bal])

    return (
        <div>
            <Appbar/>
            <div className="m-8">
                <Balance value={bal !== null ? bal.toFixed(2) : "..."} /> 
                <Users/>
            </div>
        </div>
    )
}
