import { FaTimes } from "react-icons/fa"
import Button from "../Button";
import { useState } from "react";
import baseUrl from "../../utilities/BaseURL";
import { apiFetch } from "../../utilities/apiRequest";
import { useToast } from "../../context/ToastContext";

const ContactSupportForm = ({ setContactForm }) => {

    const [input, setInput] = useState({ message: "" })
    const [loading, setLoading] = useState(false)


    const {showToast} = useToast()

    const handleChange = (event) => {
        const name = event.target.name;
        const value = event.target.value;

        setInput((prev) => ({
            ...prev, [name]: value
        }))
    }


    const handleSubmit = (event) => {
        event.preventDefault()

        if (!input.message) {
            showToast({
                status: "error",
                message: "please describe your problems!",
                duration: 5000
            })
            return
        }

        setLoading(true)

        const sendSupport = async () => {
            try {
                const req = await apiFetch(`${baseUrl}/user/support`, {
                    method: "POST",
                    Credentials: "include",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify(input)
                })

                const res = await req.json()

                if (res.status === "success") {

                    showToast({
                        status: "success",
                        message: res.message,
                        duration: 5000
                    })
                    setContactForm(false)

                    return
                }

                showToast({
                    status: "error",
                    message: res.message,
                    duration: 5000
                })

                return

            } catch (error) {

                showToast({
                    status: "error",
                    message: error.message,
                    duration: 5000
                })
            } finally {
                setLoading(false)

            }
        }


        sendSupport()
    }

    return (
        <div className="bg-[#E9F1FA] py-5 flex w-full md:w-sm   flex-col gap-6 px-5 rounded-2xl overflow-hidden">
            <div className="flex justify-between">
                <h1 className="text-2xl text-[#2E5E99] font-semibold">contact Support</h1>
                <button
                    className="cursor-pointer" type="button"
                    onClick={() => setContactForm(false)}
                >
                    <FaTimes /></button>

            </div>

            <form onSubmit={handleSubmit} className="flex flex-col gap-6">
                <div className="relative w-full">
                    <textarea
                        id="message"
                        name="message"
                        value={input.message}
                        onChange={handleChange}
                        placeholder=" "
                        rows={5}
                        className="peer w-full min-h-32 px-3 py-5 bg-[#D0DDED] font-light outline-none border border-transparent text-sm rounded-md resize-none"
                    />
                    <label
                        htmlFor="message"
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 transition-all duration-200 pointer-events-none
                  peer-focus:top-0 peer-focus:text-xs peer-focus:font-semibold peer-focus:text-blue-500  peer-focus:px-1 peer-focus:-translate-y-1/2
                  peer-not-placeholder-shown:top-0 peer-not-placeholder-shown:text-xs peer-not-placeholder-shown:font-semibold peer-not-placeholder-shown:text-blue-500
                  peer-not-placeholder-shown:px-1 peer-not-placeholder-shown:-translate-y-1/2">
                        Describe your problem here...
                    </label>
                </div>

                <div>
                    <Button primary text={loading? "Sending...":"Send"} type="submit" loading={loading} />
                </div>

            </form>
        </div>
    )
}


export default ContactSupportForm

