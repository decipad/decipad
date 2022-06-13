---
sidebar_position: 300
---

# Gallery

We've created a collection of example notebooks to inspire your imagination. 

Make a copy any of these notebooks with the `Duplicate` button to quick-start your own model.

export const Card =({children,title,description,img,notebook}) => (
  <a href={notebook} style={{textDecoration: "none", height: "auto", width: "49%", marginBottom: "15px"}}> <div class="card" style={{
  borderRadius: "3px",
  height: "100%",
  backgroundColor: "var(--ifm-code-background)"}
  }>
  <div >
<img src={img} />
  <div style={{padding: "5px 25px 20px 25px"}}>
    <b>{title}</b>
    <br></br>
      <span style={{marginTop: "5px", display: "block", fontSize: "0.8em", lineHeight: "1.5em"}} >{description}</span>
  </div>
</div>
</div>
</a>
);

## Subjects

<gridContainer style= {{  
display: "flex",
flex: "0 1 calc(25% - 1em)",
   justifyContent: "space-between",
   flexWrap: "wrap",
  }}>

<Card title="Finance" img="https://user-images.githubusercontent.com/12210180/162471244-15b6b5ba-5ed3-45ee-a6e0-475d1b018053.png" notebook="https://alpha.decipad.com/n/-Decode-F-I-R-E-%3AD8PUgXa8VQxoCIWi7Tq4A?secret=JTq7qfP3q_qbNGsYAm_Uu" description="Use the F.I.R.E model (Financial Independence, Retire Early) to understand how you can become work optional"></Card>


<Card title="Hobbies" img="https://user-images.githubusercontent.com/12210180/162471244-15b6b5ba-5ed3-45ee-a6e0-475d1b018053.png" notebook="https://alpha.decipad.com/n/-Subscription-Tracker%3Awy0DuDrADXjoUOsW59iTc?secret=DpImmwlNWuLdw4XYUhldd" description="Everything is using a subscription model nowadays. Use this model to understand your expenses"></Card>

<Card title="Random" img="https://user-images.githubusercontent.com/12210180/162471244-15b6b5ba-5ed3-45ee-a6e0-475d1b018053.png" notebook="https://alpha.decipad.com/n/bxTv4RqJC_DCPv3xXLuLX?secret=RFmB4s_xKJQo-K3RMHDnY" description="Want to make the switch to electric? Use this model to understand how to calculate your savings potential"></Card>

</gridContainer>

