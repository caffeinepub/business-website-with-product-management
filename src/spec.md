# Specification

## Summary
**Goal:** Fix admin access denial for the authenticated Internet Identity principal to enable proper admin functionality.

**Planned changes:**
- Update backend access control logic to recognize and grant admin access to the Internet Identity principal 'cauw5-5whvy-4q7pq-4esqg-sexoz-zeru4-ikce3-7ognr-63ddk-haati-tqe'
- Verify that the useActor hook correctly passes the authenticated identity when creating actor instances for backend calls

**User-visible outcome:** The authenticated Internet Identity user can successfully access the admin interface and manage products without seeing the "Access Denied" message.
