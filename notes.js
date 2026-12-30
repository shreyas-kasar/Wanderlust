import Joi from "joi"

#=> 1. Forms Validation Through Bootstrap

-> Form Validation means . Validate Form data at client side. So Only Correct Data Can be Sent To Server Side.
-> Validations Like 
    1. Some of The Form Fields Are Compulsory Required To Filled With Some Data.
    2. Price should Be Number Only.
    etc.

=> Steps ->
    1. Add booleans Attribute to The Form { novalidate }.

    2. Give { class="needs-validation" } to the Form.
        EG:- { <form action="/listings" method="post" novalidate class="needs-validation"></form> }

    3. Add an Boolean Attribute { required } to Those Input Filds Whoes Data Are Compulsary.

    4. In Form Validation of BootStrap .. They Provide Some JS code to Work This Funcationality.
       Save that JS code into Static JS file in /Public -> /JS and Connect that js File To HTML.

    5. Serve That JS File By Express Static Middleware.

-> boolean arrtibute Required to Input Field Set that Field To Required and Without Instrting Some Data into
   That Field User Cannot Submit The Form.
        
        
=> To add Custom Messages To Each Field ...

    1. Into the Field Div .. And Div with class
        { class="valid-feedback" } & { class="invalid-feedback" } 

    2. If Data In Field Is Correct ..  Then Text In "valid-feedback" Div will Be Displayed.
    3. If Data In Field Is Incorrect ..  Then Text In "invalid-feedback" Div will Be Displayed.

    EG->
    <div class="mb-3">
        <label for="title" class="form-label">Title</label>
        <input
            type="text"
            name="title"
            class="form-control"
            placeholder="Add a Catchy Title"
            required
        />
        <div class="valid-feedback">Title Looks Good!</div>
        <div class="invalid-feedback">Please Enter The Title.</div>
    </div>

------------------------------------------------------------------------------------------------------------------------

#=> 2. How To Style Form Through Bootstrap.

1. Create a Seprate Div For Every Input & Other Fields.

2. In That Div There Will be Mainly 2 Things.

    a. Lable of Field With 
        class { class="form-label" } & for { for="X" }.

    b. Input / Other Field  with 
        class { class="form-control" } & name { name="title" }. 

3. These Classes Will Apply The Custom CSS Form Styling from BootStrap.
    
    EG:->
    <div class="mb-3">
        <label for="title" class="form-label">Title</label>
        <input
            type="text"
            name="title"
            class="form-control"
            placeholder="Add a Catchy Title"
            required
        />
        <div class="valid-feedback">Title Looks Good!</div>
        <div class="invalid-feedback">Please Enter The Title.</div>
    </div>

------------------------------------------------------------------------------------------------------------------

#=> 3. How to Validate The Incoming Data From Client before Saving it into DB.

-> There is a Auto Schema Validator That Validate The Data Based on Our Defined Schema.
-> If data is not According to schema then it Throws Exact Error According to Field Which is Not Validating.According

 => Joi Schema Validator.
 -> https://joi.dev/
 -> npm i Joi

-> We Define The Schema Exactly same Like we Define In mongoose Schema. EveryTime We Pass Our Data to 
   its .validate() function. It Validate data and Generate some Result. According to Validation.

   EG ->

        const schema = Joi.object({
            username: Joi.string().alphanum().min(3).max(30).required(),

            password: Joi.string().pattern(new RegExp('^[a-zA-Z0-9]{3,30}$')),

            repeat_password: Joi.ref('password'),

            access_token: [Joi.string(), Joi.number()], //field should be array with exact elements 

            birth_year: Joi.number().integer().min(1900).max(2013),

            email: Joi.string().email({
                minDomainSegments: 2,
                tlds: { allow: ['com', 'net'] },
            }),
        })
            .required() // Object is required in Joi.object(-here-) . If we pass null/undefined -> throw err
            .with('username', 'birth_year')
            .xor('password', 'access_token')
            .with('password', 'repeat_password');

        // How to Validate Schema.. with .validate() method 
        schema.validate({ username: 'abc', birth_year: 1994 });
        // -> { value: { username: 'abc', birth_year: 1994 } } -> output

        schema.validate({});
        // -> { value: {}, error: '"username" is required' }

-> With all of These Joi's Method We Define Schema And it Validate it Through its .validate() method.

-> If there is No Error Then It Returns Only Valid Document.

        => Succesful Validatio Output Examples

        {
            value: {
                title: 'asds',
                description: 'asd',
                image: 'asds',
                price: 222,
                country: 'asds',
                location: 'dsad'
            }
        }

        -> Object does not Have Error Field When Validaion is Succesful.
    
      -----------------------------------------------------------------------

-> If There is Error Then it Retrns { error = error Message }.

    => Error output Examples -> 

        1. -> One Field Is Wrong
            {
            value: {
                title: 'dsa',
                description: 'dsad',
                image: 'asdsad',
                price: 'asdsad',
                country: 'adsa',
                location: 'asdas'
            },
            error: [Error [ValidationError]: "price" must be a number] {
                _original: {
                title: 'dsa',
                description: 'dsad',
                image: 'asdsad',
                price: 'asdsad',
                country: 'adsa',
                location: 'asdas'
                },
                details: [ [Object] ]
            }
        }
        
        2. Send an Empty Object
            {
            value: {},
            error: [Error [ValidationError]: "title" is required] {
                _original: {},
                details: [ [Object] ]
            }
            }

    ----------------------------------------------------------------------

EG of Our Project -> 

        const joi = require("joi");

        const listingSchema = joi.object({
            title : joi.string().required(),
            description : joi.string().required(),
            price : joi.number.required().min(0),
            location : joi.string().required(),
            country : joi.string().required(),
            image : joi.string().allow("", null)
        }).required();

        module.exports = listingSchema;

----------------------------------------------------------------------------------------------------------------




      

