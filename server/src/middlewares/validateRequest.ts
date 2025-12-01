// import { AnyZodObject } from "zod";
// import { catchAsync } from "../app/shared/catchAsync";

// const validateRequest = (schema: AnyZodObject) =>
//   catchAsync(async (req,_res, next) => {
//     await schema.parseAsync(req);
//     next();
//   });

// export default validateRequest;

import { AnyZodObject } from "zod";
import { catchAsync } from "../app/shared/catchAsync"; 

const validateRequest = (schema: AnyZodObject) =>
  catchAsync(async (req, _res, next) => {
    if (schema.shape.body) {
      req.body = await schema.parseAsync({
        body: req.body
      }).then(result => result.body); 
    } else {
      await schema.parseAsync(req.body);
    }
    
    next();
  });

export default validateRequest;