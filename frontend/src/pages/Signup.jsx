import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { Heading } from "../Components/Heading"
import { SubHeading } from "../Components/SubHeading"
import { Inputbox } from "../Components/Inputbox"
import { Button } from "../Components/Button"
import { BottomWarning } from "../Components/BottomWarning"
import axios from "axios"

export const Signup = () => {
    const [firstName, setFirstName] = useState("")
    const [lastName, setLastName] = useState("")
    const [username, setUserName] = useState("")
    const [password, setPassword] = useState("")
    const navigate = useNavigate()

    // helper to decode JWT token
    const decodeJwt = (token) => {
        try {
            const base64Payload = token.split(".")[1]
            const jsonPayload = atob(base64Payload)
            return JSON.parse(jsonPayload)   // => { userId: "..." }
        } catch {
            return null
        }
    }

    return (
        <div className="bg-slate-300 h-screen flex justify-center">
            <div className="flex flex-col justify-center">
                <div className="rounded-lg shadow-2xl bg-white w-80 text-center p-2 h-max px-4">

                    <Heading title={"Sign up"} />
                    <SubHeading text={"Enter your credentials to create your account"} />

                    <Inputbox label="First Name" placeholder="Avi" 
                        onChange={e => setFirstName(e.target.value)} />

                    <Inputbox label="Last Name" placeholder="Sinha"
                        onChange={e => setLastName(e.target.value)} />

                    <Inputbox label="Email" placeholder="avi.sinha@gmail.com"
                        onChange={e => setUserName(e.target.value)} />

                    <Inputbox label="Password" placeholder="123456"
                        onChange={e => setPassword(e.target.value)} />

                    <div className="pt-4">
                        <Button label="Sign up" onClick={async () => {
                            try {
                                const res = await axios.post("http://localhost:3000/api/v1/user/signup", {
                                    username, password, firstName, lastName
                                })

                                const token = res.data.token
                                localStorage.setItem("token", token)

                                const decoded = decodeJwt(token)
                                if (decoded?.userId) {
                                    localStorage.setItem("userId", decoded.userId)
                                }

                                navigate("/dashboard")
                            } catch (err) {
                                console.log("Signup failed:", err)
                                alert("Signup error — check console")
                            }
                        }} />
                    </div>

                    <BottomWarning 
                        label="Already have an account?" 
                        buttonText="Sign in" 
                        to="/signin" 
                    />
                </div>
            </div>
        </div>
    )
}
