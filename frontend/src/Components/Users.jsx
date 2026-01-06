import { useState, useEffect } from "react"
import { Button } from "./Button"
import axios from "axios"
import { useNavigate } from "react-router-dom"

export const Users = () => {
    const [users, setUsers] = useState([])
    const [filter, setFilter] = useState("")
    const [currentUser, setCurrentUser] = useState("")  // 🔥 user name
    const uid = localStorage.getItem("userId")

    useEffect(() => {
        axios.get("http://localhost:3000/api/v1/user/search?filter=" + encodeURIComponent(filter))
            .then(res => {
                const all = res.data.users || []

                const me = all.find(u => u._id === uid)   // find self
                if (me) setCurrentUser(me.firstName)     // 🔥 update name

                const others = all.filter(u => u._id !== uid) // remove self
                setUsers(others)
            })
    }, [filter])

    return <>
        <div className="text-xl font-bold mb-4">
            Welcome, {currentUser} 👋 {/* 🔥 name shown here */}
        </div>

        <div className="my-2">
            <input
                onChange={e => setFilter(e.target.value)}
                type="text"
                placeholder="Search users..."
                className="w-full px-2 py-1 border rounded border-slate-200"
            />
        </div>

        <div className="space-y-2">
            {users.map(user => <User key={user._id} user={user} />)}
            {users.length === 0 && <div className="text-sm text-slate-500">No users found.</div>}
        </div>
    </>
}

function User({ user }) {
    const navigate = useNavigate()

    return (
        <div className="flex justify-between">
            <div className="flex">
                <div className="rounded-full h-12 w-12 bg-slate-200 flex justify-center mt-1 mr-2">
                    <div className="flex flex-col justify-center text-xl h-full">
                        {user.firstName[0]}
                    </div>
                </div>
                <div className="flex flex-col justify-center h-full">
                    {user.firstName} {user.lastName}
                </div>
            </div>
            <div className="flex flex-col justify-center h-full">
                <Button
                    label={"Send Money"}
                    onClick={() => navigate("/send?id=" + user._id + "&name=" + user.firstName)}
                />
            </div>
        </div>
    )
}
