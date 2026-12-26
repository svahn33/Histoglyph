import {onRequest} from './functions/api/traffic.js';
export default {
  fetch(request,env){
    return new URL(request.url).pathname==='/api/traffic'
      ? onRequest({request,env}) : env.ASSETS.fetch(request);
  }
};
