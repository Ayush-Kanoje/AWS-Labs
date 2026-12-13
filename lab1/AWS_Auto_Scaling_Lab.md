# My AWS EC2 Auto Scaling Lab

## Objective

I wanted to see AWS launch a second EC2 instance when CPU usage increased. I used ApexCloud, a static page on an existing EC2 web server, as the workload for the lab.

## Result

The CPU target tracking policy changed my group’s desired capacity from **1 to 2**, and a second instance launched successfully. I later observed the desired capacity return from **2 to 1**, with an instance terminated after a health check and an additional replacement instance launched. The saved activity history confirms the scale-out, scale-in, and replacement events.

## Environment and configuration

| Setting | Value |
| --- | --- |
| AWS Region | Asia Pacific (Mumbai), `ap-south-1` |
| EC2 instance type | `t3.micro` |
| Server image | Custom AMI created from my existing EC2 web server |
| Auto Scaling group | Minimum 1, starting desired capacity 1, maximum 2 |
| Scaling policy | Target tracking with a 50% average CPU utilization target |
| Load balancer | None |

## 1. Prepare the web server image

I started with an EC2 instance configured to serve the ApexCloud page. I created a custom AMI from that instance so I could reuse the server configuration when launching additional instances.

![ApexCloud static page used in the lab](Proof/Screenshot%202026-12-13%20174127.png)

*ApexCloud was the website I used for the lab. The page preview is separate from the evidence of scaling.*

![EC2 console form used to create the custom AMI](Proof/Screenshot%202026-12-13%20174444.png)

*I used the existing web server as the source for the custom AMI.*

![Custom AMI summary showing practice-demo and Available status](Proof/image.png)

*The custom AMI was created successfully and is available for launch instances.*

## 2. Create the launch template and Auto Scaling group

I selected the custom AMI in a launch template and used the template to create the Auto Scaling group. I selected subnets in multiple Availability Zones and set the group to start with one instance and allow up to two. The original EC2 instance stayed outside the group.

![Auto Scaling group review showing initial desired capacity and scaling limits](Proof/Screenshot%202026-12-13%20183341.png)

*The group started at one instance and could grow to two.*

## 3. Generate CPU load and verify automatic scale-out

I added a CPU target tracking policy and generated temporary CPU load on the instance listed under **Instance management**. The EC2 monitoring graph took time to reflect the load. It eventually showed usage rising to nearly 100% on the test instance.

I checked **Activity history** to find out what triggered the launch. The **Cause** column showed that an alarm invoked my scaling policy and changed desired capacity from one to two. Both instances then appeared as healthy and `InService`.

![Auto Scaling Activity history showing scale-out, scale-in, replacement, and termination events](Proof/autoscaling-activity-history.png)

*The Activity history records that the CPU alarm moved desired capacity from 1 to 2. It also records the later change from 2 to 1, plus a health-check replacement and final termination.*

![Two running EC2 instances](Proof/Screenshot%202026-12-13%20191452.png)

*Both instances reached the InService state.*

## 4. Stop the test load and observe scale-in

I stopped the load with `killall yes` and saw CPU usage fall to nearly zero. The group initially kept two instances because its desired capacity was still two. I later captured desired capacity at one, with one instance in `Terminating`. A subsequent view showed one healthy instance remaining.

![One group instance in service and one terminating](Proof/Screenshot%202026-12-13%20190834.png)

![One healthy instance remaining in the Auto Scaling group](Proof/Screenshot%202026-12-13%20191357.png)

*The screenshots show the transition back to one instance. The Activity history confirms that the desired capacity changed from 2 to 1 and that the selected instance was taken out of service for termination.*

## Troubleshooting and observations

| What I saw | What I checked and learned |
| --- | --- |
| The CPU graph took time to rise. | I checked the EC2 monitoring graph and then used Activity history to verify the launch. Detailed monitoring was disabled on the instance. |
| The EC2 console showed three running instances. | I compared it with the group’s Instance management tab. Two belonged to the group and the third was my original standalone EC2 instance. |
| PuTTY displayed “Server refused our key.” | The SSH server rejected the key offered during that attempt. I did not record the underlying cause or the exact fix. |

![EC2 console showing the three running instances](Proof/Screenshot%202026-12-13%20190827.png)

![PuTTY error showing that the server refused the SSH key](Proof/Screenshot%202026-12-13%20165719.png)

## What I learned

- The AMI supplied the server image, the launch template supplied the launch settings, and the group managed how many instances should run.
- Desired capacity is the current target. It can change within the minimum and maximum limits when a scaling policy acts.
- The instance count shows what happened. The **Cause** field in Activity history shows what triggered it.
- This was horizontal scaling because I added capacity by adding an instance. I used synthetic CPU load and had no load balancer, so I did not test how website traffic would be distributed.

## Cleanup and cost

I recorded the extra instance’s termination during scale-in. I did not record a full cleanup or verify the final cost. To confirm both, I would check the group, the standalone EC2 instance, the custom AMI and its snapshot, any remaining EBS volumes and IP resources, and the billing console.
