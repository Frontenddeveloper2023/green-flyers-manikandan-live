import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { WifiOff, RefreshCw } from 'lucide-react';

const NetworkError = () => {
    const errorImage = `${import.meta.env.BASE_URL}404-error.gif`;
    const [isOffline, setIsOffline] = useState(!navigator.onLine);
    const [isRetrying, setIsRetrying] = useState(false);

    useEffect(() => {
        const handleOnline = () => {
            setIsOffline(false);
            window.location.reload();
        };
        const handleOffline = () => setIsOffline(true);
        const handleApiError = () => setIsOffline(true);

        window.addEventListener('online', handleOnline);
        window.addEventListener('offline', handleOffline);
        window.addEventListener('network-error', handleApiError);

        return () => {
            window.removeEventListener('online', handleOnline);
            window.removeEventListener('offline', handleOffline);
            window.removeEventListener('network-error', handleApiError);
        };
    }, []);

    const handleRetry = () => {
        setIsRetrying(true);
        setTimeout(() => {
            if (navigator.onLine) {
                setIsOffline(false);
                window.location.reload(); // clear potentially failed state
            }
            setIsRetrying(false);
        }, 1500);
    };

    if (!isOffline) return null;

    return (
        <div className="fixed inset-0 z-999999 flex items-center justify-center bg-black/50 backdrop-blur-sm">
            <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                className="bg-white dark:bg-gray-800 p-8 rounded-2xl shadow-2xl max-w-sm w-full text-center border border-gray-200"
            >
                <div className="flex justify-center mb-6">
                    <div className='w-40'>
                        <img src={errorImage} alt="" />
                    </div>

                </div>

                <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-2">
                    Connection Lost
                </h2>

                <p className="text-gray-500 dark:text-gray-400 mb-8">
                    Oops! It seems you're offline. Please check your internet connection and try again.
                </p>

                <div class="p-10">
                    <button
                        class="relative inline-flex items-center justify-between
           bg-[#40B3A2] min-w-[10px]
           px-3 py-2
           text-white text-xs font-semibold
           tracking-[1.2px] uppercase
           rounded shadow-lg
           overflow-hidden
           hover:opacity-95 transition"
                        onClick={handleRetry}
                        disabled={isRetrying}
                    >

                        {isRetrying ? (
                            <>
                                <RefreshCw className="animate-spin mx-1" size={20} />
                                Retrying...
                            </>
                        ) : (
                            "Retry Connection"
                        )}

                    </button>
                </div>
            </motion.div>
        </div>
    );
};

export default NetworkError;
