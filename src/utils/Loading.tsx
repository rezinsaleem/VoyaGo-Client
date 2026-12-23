/** Full-screen wait while a page's code or session check loads. */
const Loading = () => (
  <div role="status" className="grid min-h-screen place-items-center bg-chalk">
    <div className="w-56">
      <div className="h-3 overflow-hidden border-2 border-tar bg-chalk">
        <div className="loading-tape h-full w-[200%]" />
      </div>
      <p className="letter mt-3 text-center text-letter-xs text-tar/70">Loading</p>
    </div>
  </div>
);

export default Loading;
