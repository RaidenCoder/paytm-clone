import { BottomWarning } from "../Components/BottomWarning"
import { Button } from "../Components/Button"
import { Heading } from "../Components/Heading"
import { Inputbox } from "../Components/Inputbox"
import { SubHeading } from "../Components/SubHeading"
import { useState } from "react"
import { useNavigate } from "react-router-dom"
import axios from "axios"

export const Signin = () => {
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const navigate = useNavigate();

    function decodeJwt(token) {
        try {
            const payloadBase64 = token.split(".")[1];          
            const jsonPayload = atob(payloadBase64);            
            return JSON.parse(jsonPayload);                     
        } catch (e) {
            console.error("Failed to decode JWT", e);
            return null;
        }
    }

    return (
      <div className="bg-slate-300 h-screen flex justify-center">
        <div className="flex flex-col justify-center">
          <div className="rounded-lg bg-white w-80 text-center p-2 h-max px-4">

            <Heading title={"Sign in"} />
            <SubHeading text={"Enter your credentials to access your account"} />

            <Inputbox
              placeholder="avi.sinha@gmail.com"
              label={"Email"}
              onChange={(e) => {
                setUsername(e.target.value);
              }}
            />

            <Inputbox
              placeholder="123456"
              label={"Password"}
              onChange={(e) => {
                setPassword(e.target.value);
              }}
            />

            <div className="pt-4">
              <Button
                label={"Sign in"}
                onClick={async () => {
                  try {
                    const response = await axios.post("http://localhost:3000/api/v1/user/signin", {
                      username,
                      password
                    });

                    const token = response.data.token;
                    localStorage.setItem("token", token);

                    
                    const payload = decodeJwt(token);
                    if (payload && payload.userId) {
                      localStorage.setItem("userId", payload.userId);
                    }

                    navigate("/dashboard");
                  } catch (err) {
                    console.error("Signin error:", err);
                    alert("Error while logging in");
                  }
                }}
              />
            </div>

            <BottomWarning 
              label={"Don't have an account?"} 
              buttonText={"Sign up"} 
              to={"/signup"} 
            />

          </div>
        </div>
      </div>
    )
}
