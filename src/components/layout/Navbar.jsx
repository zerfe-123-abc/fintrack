import { Link } from 'react-router-dom';
import {
  Menu
} from "lucide-react"
const Navbar = ({setIsSidebarOpen}) => {

    return (
        <div  className="py-4 px-8 bg-slate-900 flex  items-center gap-4">
            <button 
            onClick={()=>setIsSidebarOpen(true)}
            className='text-gray-100 cursor-pointer md:hidden'>
                <Menu size={24}/>
            </button>
         
        <nav >
            
                <Link to='/' className='text-3xl font-bold text-orange-300'>💰 FinTrack</Link>
        </nav>
        </div>
    )
}
export default Navbar