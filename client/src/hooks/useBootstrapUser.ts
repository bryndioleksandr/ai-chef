import {useDispatch} from "../store/store.ts";
import {useEffect, useState} from "react";
import {authApi} from "../api/auth.ts";
import {logout, setUser} from "../store/slices/user.ts";

export const useBootstrapUser = () => {
    const dispatch = useDispatch();
    const [ready, setReady] = useState<boolean>(false);

    useEffect(() => {
       authApi.bootstrap()
           .then((user) => {
               dispatch(user ? setUser(user) : logout());
           })
           .catch(() => { })
           .finally(() => setReady(true))
    }, [dispatch]);
    return ready;
}