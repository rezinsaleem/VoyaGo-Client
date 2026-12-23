import Navbar from '../Home/Navbar';
import Inbox from './Inbox';

const ChatMain = () => (
  <div className="flex min-h-screen flex-col bg-chalk">
    <Navbar />
    <main className="flex-1">
      <Inbox />
    </main>
  </div>
);

export default ChatMain;
