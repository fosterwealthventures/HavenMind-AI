# HavenMIND LOA — Plus Pack

Adds role-based nav links component, notifications on Conditions, audit logs, S3/GCS presigned uploads, CSV export, and basic security headers via middleware.

## Install
1) Merge `prisma/schema.prisma` and run:
   `npx prisma migrate dev -n "loa-plus" && npx prisma generate`
2) Install deps if using S3: `npm i @aws-sdk/client-s3 @aws-sdk/s3-request-presigner`
3) Use `<NavLoanLinks />` in your header.
