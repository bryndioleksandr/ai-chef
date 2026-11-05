import {ButtonLink} from "./ButtonLink.tsx";

export const NotLoggedIn = () => {
    return (
        <div className="flex flex-col text-center p-2 gap-8 items-center">
            <h1 className='text-2xl'>
                This page is available only for logged in users. <br/> Would u like to login?
            </h1>
            <ButtonLink buttonText='Login or register' buttonLink='/login' className='w-1/2 text-xl'/>
        </div>
    )
}