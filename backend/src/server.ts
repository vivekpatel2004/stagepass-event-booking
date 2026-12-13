import {app} from './app.js';
import {env} from './config/env.js';
import {prisma} from './config/database.js';
const server=app.listen(env.PORT,()=>console.info(`StagePass API listening on port ${env.PORT}`));
async function shutdown(signal:string){
 console.info(`${signal} received; shutting down`);
 server.close(async()=>{await prisma.$disconnect();process.exit(0);});
 setTimeout(()=>process.exit(1),10000).unref();
}
process.on('SIGTERM',()=>void shutdown('SIGTERM'));
process.on('SIGINT',()=>void shutdown('SIGINT'));
