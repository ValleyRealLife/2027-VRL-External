# Redirect rules: old vrl.church addresses to the new site

For Web Agility (Admin Tools > Installed Plugins > Web Agility > Redirector Rules). ClickUp: 6.1 301 redirect map.

- Every rule: Regex, URL only, not case sensitive, action Redirect. Enter them **in this order**; the first match wins.
- Start as 302. Switch to 301 once each works (Chrome remembers 301s).
- The site name is in every pattern on purpose: the plugin sees every request to the server, and these must not touch the current site yet.
- At cutover, in every pattern change `new\.vrl\.church` to `(?:www\.)?vrl\.church`, and in every target change `new.vrl.church` to the live address.
- Tested 2026-12-24 outside the plugin: 51 old addresses each land on a working page, and none of the 758 new-site addresses crawled is caught.
- Events live at `/next-steps/events/{EventOccurrenceId}`. Leave `events/{EventOccurrenceId}` out of Rock: rule 2 sends the short address there.

## 1. Event details

Source:

```
^https?:\/\/new\.vrl\.church\/(?:get-involved\/events\/details|page\/1116)\/?\?(?:.*&)?EventOccurrenceId=(\d+).*$
```

Target:

```
https://new.vrl.church/next-steps/events/$1
```

## 2. Short event address

Keeps short links working for texts, print and anything already shared.

Source:

```
^https?:\/\/new\.vrl\.church\/events\/(\d+)\/?(?:\?.*)?$
```

Target:

```
https://new.vrl.church/next-steps/events/$1
```

## 3. Events list

Replaces the Rock redirect page at /events.

Source:

```
^https?:\/\/new\.vrl\.church\/(?:(?:get-involved\/)?events|page\/1269)\/?(?:\?.*)?$
```

Target:

```
https://new.vrl.church/next-steps/events
```

## 4. Group details

Same group ids on both sites.

Source:

```
^https?:\/\/new\.vrl\.church\/lgdetail\/?\?(?:.*&)?GroupId=(\d+).*$
```

Target:

```
https://new.vrl.church/next-steps/find-a-group/details?GroupId=$1
```

## 5. Group search

Put after Group details.

Source:

```
^https?:\/\/new\.vrl\.church\/(?:lgsearch|lgdetail)\/?(?:\?.*)?$
```

Target:

```
https://new.vrl.church/next-steps/find-a-group
```

## 6. Volunteer opportunity

Same opportunity ids on both sites.

Source:

```
^https?:\/\/new\.vrl\.church\/page\/1209\/?\?(?:.*&)?OpportunityId=(\d+).*$
```

Target:

```
https://new.vrl.church/next-steps/volunteer/detail?OpportunityId=$1
```

## 7. Phone lookup forms

Winter Camp event pages link here today.

Source:

```
^https?:\/\/new\.vrl\.church\/phoneform\/?\?(.+)$
```

Target:

```
https://new.vrl.church/forms/lookup?$1
```

## 8. Request care form

Source:

```
^https?:\/\/new\.vrl\.church\/Forms\/RequestCare\/?(?:\?.*)?$
```

Target:

```
https://new.vrl.church/forms/lookup?WorkflowTypeId=426&Title=Request%20Care
```

## 9. Baptism form

Source:

```
^https?:\/\/new\.vrl\.church\/Baptism-Form\/?(?:\?.*)?$
```

Target:

```
https://new.vrl.church/forms/lookup?WorkflowTypeId=494&Title=start%20your%20Baptism%20journey
```

## 10. NextGen application

Source:

```
^https?:\/\/new\.vrl\.church\/nextgen-ministry-volunteer-application\/?(?:\?.*)?$
```

Target:

```
https://new.vrl.church/forms/nextgen-volunteer-application
```

## 11. Family pre-registration

Source:

```
^https?:\/\/new\.vrl\.church\/familypreregistration\/?(?:\?.*)?$
```

Target:

```
https://new.vrl.church/ministries/kids/family-preregistration
```

## 12. Prayer request

Source:

```
^https?:\/\/new\.vrl\.church\/(?:care\/request-prayer\/?(?:\?.*)?|watch\/live\/cta\/?\?(?:.*&)?cta=prayer(?:&.*)?)$
```

Target:

```
https://new.vrl.church/ministries/care/request-prayer
```

## 13. Prayer team

Where the current site sends it.

Source:

```
^https?:\/\/new\.vrl\.church\/care\/prayer-team\/?(?:\?.*)?$
```

Target:

```
https://new.vrl.church/prayer-team
```

## 14. Live

Put after Prayer request.

Source:

```
^https?:\/\/new\.vrl\.church\/watch\/live(?:\/cta)?\/?(?:\?.*)?$
```

Target:

```
https://new.vrl.church/sermons/live
```

## 15. Previous messages

Source:

```
^https?:\/\/new\.vrl\.church\/watch\/previous-messages\/?(?:\?.*)?$
```

Target:

```
https://new.vrl.church/sermons/previous-messages
```

## 16. Old series and message links

Stopgap: opens the list, not the message, until the lookup page exists. Keep as 302.

Source:

```
^https?:\/\/new\.vrl\.church\/page\/111[89]\/?\?(?:.*&)?Item=\d+.*$
```

Target:

```
https://new.vrl.church/sermons/previous-messages
```

## 17. Sermon resources

Source:

```
^https?:\/\/new\.vrl\.church\/(?:watch\/resources(?:\/.*)?|resources(?:\/group-questions)?)\/?(?:\?.*)?$
```

Target:

```
https://new.vrl.church/sermons/resources
```

## 18. Bible app

Another site.

Source:

```
^https?:\/\/new\.vrl\.church\/bibleapp\/?(?:\?.*)?$
```

Target:

```
https://www.bible.com/organizations/6452cc34-6867-465b-bfef-68621c5fb51e?utm_source=yvapp&utm_medium=share&utm_content=partner-page
```

## 19. Beliefs

Source:

```
^https?:\/\/new\.vrl\.church\/about\/our-beliefs\/?(?:\?.*)?$
```

Target:

```
https://new.vrl.church/about/beliefs
```

## 20. Location

Source:

```
^https?:\/\/new\.vrl\.church\/(?:(?:about\/)?locations|about\/locations\/directions|page\/(?:1155|1537))\/?(?:\?.*)?$
```

Target:

```
https://new.vrl.church/about/location
```

## 21. Staff

Source:

```
^https?:\/\/new\.vrl\.church\/staff\/?(?:\?.*)?$
```

Target:

```
https://new.vrl.church/about/our-staff
```

## 22. Contact

Source:

```
^https?:\/\/new\.vrl\.church\/contact\/?(?:\?.*)?$
```

Target:

```
https://new.vrl.church/about/contact-us
```

## 23. About

Our Story has no page of its own on the new site: confirm.

Source:

```
^https?:\/\/new\.vrl\.church\/(?:about\/our-story|page\/1244)\/?(?:\?.*)?$
```

Target:

```
https://new.vrl.church/about
```

## 24. Adults

Source:

```
^https?:\/\/new\.vrl\.church\/(?:ministries|next-steps)\/life-groups\/?(?:\?.*)?$
```

Target:

```
https://new.vrl.church/ministries/adults
```

## 25. Renew

Source:

```
^https?:\/\/new\.vrl\.church\/(?:renew|ministries\/recovery)\/?(?:\?.*)?$
```

Target:

```
https://new.vrl.church/ministries/renew
```

## 26. Ministries

Source:

```
^https?:\/\/new\.vrl\.church\/page\/1511\/?(?:\?.*)?$
```

Target:

```
https://new.vrl.church/ministries
```

## 27. Next steps

Confirm.

Source:

```
^https?:\/\/new\.vrl\.church\/(?:next-steps\/your-next-steps|page\/1188)\/?(?:\?.*)?$
```

Target:

```
https://new.vrl.church/next-steps
```

## 28. Volunteer

Source:

```
^https?:\/\/new\.vrl\.church\/volunteer\/?(?:\?.*)?$
```

Target:

```
https://new.vrl.church/next-steps/volunteer
```

## 29. Give

Source:

```
^https?:\/\/new\.vrl\.church\/give\/give-now\/?(?:\?.*)?$
```

Target:

```
https://new.vrl.church/give
```

## 30. Giving history

Source:

```
^https?:\/\/new\.vrl\.church\/MyAccount\/GivingHistory\/?(?:\?.*)?$
```

Target:

```
https://new.vrl.church/my-account
```

## Needs a decision

- `/next-steps/the-journey`: goes to the First Step event on the current site
- `/easter`, `/easter/invitation`, `/easter/volunteer`, `/easter/baptisms`: no Easter page on the new site yet
- `/christmas/volunteer`: linked from the new Christmas page but missing there
- `/summer`: still shows Kids Camp 2025 on the current site
- Series and message links (rule 16) open the message list until a lookup page exists

## Find the rest

The rules cover addresses linked from the current site. This lists its other routes that the new site doesn't have (read-only; Rock's SQL Command page):

```sql
SELECT pr.[Route], p.[Id] AS [PageId], p.[InternalName]
FROM [PageRoute] pr
JOIN [Page] p ON p.[Id] = pr.[PageId]
JOIN [Layout] l ON l.[Id] = p.[LayoutId]
WHERE l.[SiteId] = (SELECT l1.[SiteId] FROM [Page] p1 JOIN [Layout] l1 ON l1.[Id] = p1.[LayoutId] WHERE p1.[Id] = 1118)
  AND NOT EXISTS (
    SELECT 1 FROM [PageRoute] r2
    JOIN [Page] p2 ON p2.[Id] = r2.[PageId]
    JOIN [Layout] l2 ON l2.[Id] = p2.[LayoutId]
    WHERE r2.[Route] = pr.[Route]
      AND l2.[SiteId] = (SELECT l3.[SiteId] FROM [Page] p3 JOIN [Layout] l3 ON l3.[Id] = p3.[LayoutId] WHERE p3.[Id] = 41952)
  )
ORDER BY pr.[Route];
```
