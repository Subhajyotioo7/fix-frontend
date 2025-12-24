// import { useNavigate } from "react-router-dom";

// import RoomChat from "../components/RoomChat"; 

// import { useParams } from "react-router-dom";

// export default function RoomDetail() {

//     const navigate = useNavigate();
//   const { roomId } = useParams();

//   return (
//     <div className="min-h-screen flex items-center justify-center bg-gray-900 text-white">
//       <div className="bg-gray-800 p-6 rounded-xl">
//         <h1 className="text-2xl font-bold">🎮 Room ID: {roomId}</h1>
//         <p className="mt-2 text-gray-300">
//           Welcome to the game room!
//         </p>
//         <RoomChat roomId={roomId} />
//       </div>
//     </div>
//   );
// }



import { useNavigate, useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import RoomChat from "../components/RoomChat";

export default function RoomDetail() {
  const navigate = useNavigate();
  const { roomId } = useParams();

  const [user, setUser] = useState(null);

  useEffect(() => {
    fetchUser();
  }, []);

  const fetchUser = async () => {
    const token = localStorage.getItem("token");
    if (!token) return;

    const res = await fetch("http://127.0.0.1:8000/api/profile/", {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (res.ok) {
      const data = await res.json();
      setUser(data);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-900 text-white">
      <div className="bg-gray-800 p-6 rounded-xl w-full max-w-2xl">

        <h1 className="text-2xl font-bold">🎮 Room ID: {roomId}</h1>
        <p className="mt-2 text-gray-300 mb-4">
          Welcome to the game room!
        </p>

        {/* Chat */}
        <RoomChat roomId={roomId} />

        {/* ✅ Admin Winner Panel (INSIDE COMPONENT) */}
        {user?.is_admin && (
          <div className="mt-4 bg-gray-900 p-4 rounded-xl border border-green-700">
            <h3 className="text-lg font-bold text-green-400 mb-2">
              🏆 Declare Winners
            </h3>

            <input
              className="w-full p-2 rounded bg-gray-700 text-white mb-2"
              placeholder="1st: PlayerA | 2nd: PlayerB"
            />

            <button
              className="w-full bg-green-600 py-2 rounded-lg font-bold text-white hover:bg-green-700"
            >
              Publish Winner List
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
