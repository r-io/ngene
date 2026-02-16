# README

**IN PROGRESS**

This is a boilerplate for a basic strapi site at 4mation, the requirements are not defined yet and this is a working prototype to help define what we need and how to do it

---

# Ngene

* A short description of the project.
* Any important context/history (eg: boilerplate used).

## How do I get set up?

Node Version: 20

### Prequisite:
- `nvm use 20`

### Backend:
- `cd api`
- `yarn dev`

### Frontend:
- `cd frontend`
- `yarn dev`

* Summary of set up
* Configuration
* Dependencies
* Database configuration
* Deployment instructions

## How do I run tests?

* Details of the testing framework.
* How to run tests locally/in a pipeline.


## Deployment and Git Workflow

* Details of git workflow/branching strategy used, refering to documentation.
    * eg: https://4mation.atlassian.net/wiki/spaces/PD/pages/27361496/Git
* Details of how the application is deployed (bitbucket pipelines, to dev then stage etc..).


# Production Release Via Bitbucket Pipelines

1. Create a newPR to merge the release branch into master
2. Wait for all the Vercel and pipeline checks to pass.
3. Merge the PR to master
4. (You only need to run this if you have environment changes otherwise go to next step. If needed this must be run before the frontend 'production-deploy'.) Run pipeline for master ‘ production-application-infrastructure’  only need to run this if you have environment changes.)
5. Wait for pipeline to deploy
6. Run pipeline for master ‘ production-deploy’
7. Create a tag for the commit that merged the release into master.
8. Test all changes in production environment. (Note we can only do this while production is not live being used with customers.)
9. Send email to the client that the new version has been released to production.
10. Once acceptance criteria has been approved by client, move all relevant tickets to done inside the release.
11. Move out anything that will not be released.

* Note: for 'production-deploy’ does the frontend and ‘application-infrastructure’ does the backend.


# UAT Release 
1. Run pipeline for ‘ uat-deploy ’ on the release branch . (Do not merge the branch into UAT so that if we need to rollback we can just ‘uat-deploy’ the uat branch.NOTE: For UAT uat-deploy does both frontend and backend 


## Infrastructure Via Bitbucket Pipelines

* Some detail about infrastructure (stage/prod).

## Further Reading

* Links to confluence (spec, technical docs).
* Link to contributing.md file in this repo.

## Who do I talk to?

* Repo owner or admin.
* Other community or team contact.

## The pricing setup:
The pricing setup was previously hard coded and needed a new deployment after a price change, changes were made in order to make the setup more dynamic.

An outline of how the prices are fetched and structured in the application:

1. **API Endpoint Definition**:
- The prices are fetched using the `useGetPricesQuery` hook from `redux/api/userLicenseAPI.ts`
- The endpoint is defined as a GET request to `/license-prices`
- It returns an array of `IAccountLicense` objects

2. **Backend Implementation**:
- The backend endpoint is implemented in `api/src/api/user-license/controllers/user-license.ts`
- The `getPrices` controller fetches all account licenses that have a `stripe_price_id` from the database
- It uses Strapi's entity service to query the `account-license` collection

3. **Data Structure**:
The prices are organized by:
- Account Type: 'Regular' or 'Academic'
- License Type: 'Standard' or 'Advanced'
- Period: 'YEARLY_1' (1 year) or 'YEARLY_3' (3 years)

4. **Usage in Frontend**:
- The prices are used in multiple components including `LicenseOptions`, `UpgradeLicense`, and `PaymentSuccess`
- The data is filtered and mapped based on the account type and license type
- For example, in `LicenseOptions`, the prices are used to populate the pricing options for different license types

5. **Price Filtering**:
The code filters the prices into specific categories:
```typescript
const standardLicenses = priceData!.filter((e)=>(e.account === 'Regular'));
const academicLicenses = priceData!.filter((e)=>(e.account === 'Academic'));
```

6. **Price Mapping**:
The prices are mapped to specific license types and periods:
```typescript
const regularStandardLicenseOneYear = standardLicenses!.filter((e)=>(e.license === 'Standard' && e.period === 'YEARLY_1'))[0];
const regularStandardLicenseThreeYears = standardLicenses!.filter((e)=>(e.license === 'Standard' && e.period === 'YEARLY_3'))[0];
// ... and so on for other combinations
```

7. **Error Handling**:
- The backend includes error handling for cases where no license prices are found
- The frontend checks for successful data fetching using the `getPricesSuccess` flag

This structure allows for flexible pricing management through the backend while maintaining a consistent interface for the frontend to display and use the pricing information.

Let me search through the codebase to understand how trial licenses are created and linked to the account_license objects.


## Trial Licenses - To be updated
The current setup for trial licenses has not been updated as was done with full licenses yet.

Outline of how trial licenses are created and linked to account_license objects 1 or 6:

1. **Frontend License Creation**:
In `frontend/pages/license-options.tsx`, when a user clicks the "TRY NOW" button for a trial license:
```typescript
createLicense({
    account_license: String(accountType) === 'Regular' ? 1 : 6,
    start_date: today.toISOString(),
    expiry_date: expiryDate.toISOString(),
    school_name: schoolName ? String(schoolName) : '',
    license_name: String(accountType),
    license_number: `${year}-${uuid.slice(0, 6)}-01`,
});
```
- For Regular accounts, it uses account_license ID `1`
- For Academic accounts, it uses account_license ID `6`

2. **Backend License Creation**:
In `api/src/api/user-license/controllers/user-license.ts`, the `createLicense` controller handles the creation:
```typescript
const userLicense = await strapi.db
    .query('api::user-license.user-license')
    .create({
        data: {
            account_license,
            start_date,
            expiry_date,
            license_number: `${year}-${uuid.slice(0, 6)}-01`,
            license_name,
            admin: id,
            school_name,
            // Automatically assign the trial license to the user
            member: id,
        },
    });
```

3. **License Types and Features**:
In `license-options.tsx`, the trial license is defined with specific features:
```typescript
{
    type: 'Trial',
    description: 'Try out all Standard features for 30 days.',
    items: [
        {
            id: 1,
            label: 'Experimental design output is redacted in the trial version.',
        },
    ],
    buttonType: 'secondary',
    buttonText: 'TRY NOW',
    buttonIcon: 'next',
}
```

4. **License Duration**:
- Trial licenses are created with a 30-day duration
- This is set in the frontend before creating the license:
```typescript
const expiryDate = new Date();
expiryDate.setDate(expiryDate.getDate() + 30);
```

5. **License Assignment**:
- When a trial license is created, it's automatically assigned to the user who created it
- This is done by setting both `admin` and `member` fields to the user's ID
- The license is linked to the appropriate account_license object (1 for Regular, 6 for Academic)

6. **Validation**:
The backend performs several validations before creating a trial license:
- Checks if the user already has a Basic license
- Verifies if any existing Basic license has expired
- Ensures the user doesn't have any admin licenses

This system ensures that:
- Regular users get trial license ID 1
- Academic users get trial license ID 6
- Trial licenses are properly linked to users
- Trial licenses have a 30-day duration
- Users can't have multiple trial licenses
- The trial license features are properly configured

## How to add/update 

With the changes that have been made to Ngene there are now 8 'Account License' entries that hold the price objects used to populate the frontend. As described above these entries are now filtered by their properties rather than their specific ID and the relevant 'stripe_price_id' for each is contained in the object rather than being fetched from a hardcodede list and matched based on the location in the list.

As such depending on what you need to change you will need to do the following:

1. Update the label:
    - This can be done in strapi, log into the strapi admin panel and open the 'Account License' collection. You can filter only licenses that have 'stripe_price_id's in order to get the list of license objects being used in the license options screen.
    - Once you have found the specific 'Account License' that needs updating and opened it you will see multiple fields relevant to what is displayed in the frontend and fields used in the backend logic:
        - price_label: This field controlls the text displayed in the price option button for the specific price. e.g. 'USD $449 for 1 year'
        - price: this is the numerical representation of the price in dollars, used for calculations in the code and should match the base license price.
        - duration_in_days: this is provided aswell as the period field in order to simplify calculations in the code when it fetches prices.
        - stripe_price_id: This field holds the price object id for the price created in 'STRIPE' this ID is used when generating the checkout in order to point to the correct price.
        - period: This field describes the duration as a type and is used by the code to filter specific licenses.
        - account: This fields describes wheather a license is Regular or Academic and is used to filter down to specific licenses.
        - license: This field describes if a license is standard, advanced, basic(trial) or classroom. 
    - Updating these fields will directly affect the visuals displayed in the frontend, so if text needs to be updated it can be done here. As the code uses combinations of fields to identify prices e.g. account:license:period is used to target specific prices, you must be careful when updating any of these fields.

2. Update an existing license price:
    - In order to add a new price to an existing license:
    1. First in 'STRIPE' you will need to find the 'product' e.g. if we are updating the price of the 'Standard Academic Licence' for the 3 year period find that product in stripe.
    2. If you click on the product you will see multiple prices, each price is an object
    3. Click the add price button to create a new price object for the current product.
        - Ensure you chose One-off charge, Flat raate and set 'Include tax in price' to 'No', this ensures that tax is calculated additionally to the price that is set.
    4. Once the new price object is created it will appear in the list of prices for the object.
    5. Click on the new price object
        - The price_id will be on the top right of the page, click to copy it.
        - The price_id will need to be updated in 'strapi' for the 'Account License' that is being updated.
        - The price_id will look something like 'price_1QyUA6ApD4AZdJZVoehoFcTE' and should be updated in the 'stripe_price_id' field in strapi.
    6. Once the stripe_price_id is updated ensure the labels are updated to match if needed.
    7. After saving the changes the frontend should reflect this after refreshing.
    8. It should not cause issues but it is a good idea to 'archive' old prices to avoid any chances of them being accessed.

3. Create a new price object.
    While editing the existing prices can now be done without re-deploying the code base the code is not dynamic enough to add new price points without some intervention. if a new price point e.g. Standard Academic 5 years needs to be added updates will need to be made to the code:
    e.g.
    1. The 'period' in the 'Account License' collection will need an additional option added 'YEARLY_5'
    2. A new 'STRIPE' product with a price will need to be created in stripe.
    3. A new 'Account License' entry will need to be created with fields account:license:period set to 'Academic':'Standard':'YEARLY_5'
    4. The code in the 'license-options', 'payment-summary' and 'ugrade' pages will need to be adjusted.
    5. The code in the backend api endpoints may also need to be adjusted.

    Any additional future refactors should focus on making this a dynamic flow.

4. Updating the Trial period objects
    - As the trial periods are not currently fetched dynamically if we need to update them in the future e.g. increase or decrease the trial period.
        1. The strapi 'Account License' objects with id 1 and 6 will need to be edited.
        2. The logic that calculates upgrade prices may need to be revisisted.
        3. Additional options for license 'period's may need to be added.
    - Note if any changes are to be made it is suggested that the trial objects are also refactored to be dynamic and editable without needign to adjust any code. 
